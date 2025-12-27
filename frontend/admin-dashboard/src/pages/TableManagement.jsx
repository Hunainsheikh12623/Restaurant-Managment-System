import { useState, useEffect } from 'react';
import { Table2, Users, Plus, QrCode, Trash2, RefreshCw, X } from 'lucide-react';
import { tableAPI } from '../services/api';

function TableManagement() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [newTable, setNewTable] = useState({ number: '', capacity: 4 });

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      setLoading(true);
      const response = await tableAPI.getAll();
      setTables(response.data);
    } catch (error) {
      console.error('Error fetching tables:', error);
      alert('Failed to load tables. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const addTable = async () => {
    if (!newTable.number || newTable.capacity < 1) {
      alert('Please fill in all fields correctly');
      return;
    }

    try {
      const response = await tableAPI.create(newTable);
      setTables([...tables, response.data]);
      setShowAddModal(false);
      setNewTable({ number: '', capacity: 4 });
      alert('Table added successfully!');
    } catch (error) {
      console.error('Error adding table:', error);
      alert(error.response?.data?.message || 'Failed to add table');
    }
  };

  const toggleTableStatus = async (table) => {
    try {
      await tableAPI.updateStatus(table._id, !table.isOccupied);
      setTables(tables.map(t => 
        t._id === table._id 
          ? { ...t, isOccupied: !t.isOccupied }
          : t
      ));
    } catch (error) {
      console.error('Error updating table status:', error);
      alert('Failed to update table status');
    }
  };

  const deleteTable = async (tableId) => {
    if (!confirm('Are you sure you want to delete this table?')) return;
    
    try {
      await tableAPI.delete(tableId);
      setTables(tables.filter(table => table._id !== tableId));
      alert('Table deleted successfully!');
    } catch (error) {
      console.error('Error deleting table:', error);
      alert('Failed to delete table');
    }
  };

  const showQRCode = (table) => {
    setSelectedTable(table);
    setShowQRModal(true);
  };

  const getQRCodeUrl = (tableNumber) => {
    // You should replace this with your actual customer app URL
    const customerAppUrl = `${window.location.protocol}//${window.location.hostname}:5173/?table=${tableNumber}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(customerAppUrl)}`;
  };

  const downloadQRCode = (tableNumber) => {
    const link = document.createElement('a');
    link.href = getQRCodeUrl(tableNumber);
    link.download = `table-${tableNumber}-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-24 w-24 border-b-8 border-blue-600 mx-auto mb-8"></div>
          <p className="text-2xl font-bold text-gray-600">Loading Tables...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 md:p-12">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-6xl font-black text-gray-900 mb-3">Table Management</h1>
          <p className="text-2xl text-gray-600">Manage restaurant tables and seating</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={fetchTables}
            className="bg-gray-200 text-gray-700 px-6 py-4 rounded-2xl font-bold hover:bg-gray-300 transition flex items-center gap-2"
          >
            <RefreshCw size={20} />
            Refresh
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition flex items-center gap-3 shadow-lg"
          >
            <Plus size={24} />
            Add Table
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <p className="text-gray-600 font-bold mb-2">Total Tables</p>
          <p className="text-4xl font-black text-gray-900">{tables.length}</p>
        </div>
        <div className="bg-green-500 rounded-2xl p-6 shadow-lg text-white">
          <p className="font-bold mb-2 opacity-90">Available</p>
          <p className="text-4xl font-black">{tables.filter(t => !t.isOccupied).length}</p>
        </div>
        <div className="bg-red-500 rounded-2xl p-6 shadow-lg text-white">
          <p className="font-bold mb-2 opacity-90">Occupied</p>
          <p className="text-4xl font-black">{tables.filter(t => t.isOccupied).length}</p>
        </div>
      </div>

      {/* Tables Grid */}
      {tables.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-xl p-16 text-center">
          <Table2 size={80} className="mx-auto text-gray-300 mb-6" />
          <p className="text-2xl font-bold text-gray-500">No tables found</p>
          <p className="text-lg text-gray-400 mt-2">Add tables to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {tables.map(table => (
            <div
              key={table._id}
              className={`rounded-3xl p-8 shadow-xl hover:shadow-2xl transition ${
                table.isOccupied
                  ? 'bg-gradient-to-br from-red-500 to-red-600 text-white'
                  : 'bg-gradient-to-br from-green-500 to-green-600 text-white'
              }`}
            >
              {/* Table Icon */}
              <div className="flex items-center justify-center mb-6">
                <div className="bg-white bg-opacity-20 rounded-full p-6">
                  <Table2 size={48} strokeWidth={2.5} />
                </div>
              </div>

              {/* Table Number */}
              <div className="text-center mb-6">
                <p className="text-lg font-bold mb-2 opacity-90">Table</p>
                <p className="text-6xl font-black">{table.number}</p>
              </div>

              {/* Capacity */}
              <div className="flex items-center justify-center gap-2 mb-6 bg-white bg-opacity-20 rounded-2xl py-3">
                <Users size={24} />
                <span className="text-xl font-bold">{table.capacity} seats</span>
              </div>

              {/* Status */}
              <div className="text-center mb-6">
                <span className="text-lg font-bold">
                  {table.isOccupied ? '🔴 OCCUPIED' : '🟢 AVAILABLE'}
                </span>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <button
                  onClick={() => toggleTableStatus(table)}
                  className="w-full bg-white text-gray-900 py-3 rounded-2xl font-bold hover:bg-gray-100 transition"
                >
                  {table.isOccupied ? 'Mark Available' : 'Mark Occupied'}
                </button>
                
                <button
                  onClick={() => showQRCode(table)}
                  className="w-full bg-white bg-opacity-20 backdrop-blur py-3 rounded-2xl font-bold hover:bg-opacity-30 transition flex items-center justify-center gap-2"
                >
                  <QrCode size={20} />
                  QR Code
                </button>

                <button
                  onClick={() => deleteTable(table._id)}
                  className="w-full bg-red-500 bg-opacity-50 backdrop-blur py-3 rounded-2xl font-bold hover:bg-opacity-70 transition flex items-center justify-center gap-2"
                >
                  <Trash2 size={20} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Table Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-black text-gray-900">Add New Table</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Table Number *
                </label>
                <input
                  type="text"
                  value={newTable.number}
                  onChange={(e) => setNewTable({ ...newTable, number: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-600"
                  placeholder="e.g., 1, A1, VIP-1"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Capacity (seats) *
                </label>
                <input
                  type="number"
                  value={newTable.capacity}
                  onChange={(e) => setNewTable({ ...newTable, capacity: parseInt(e.target.value) || 1 })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-600"
                  min="1"
                  max="20"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 bg-gray-200 text-gray-700 py-4 rounded-2xl font-bold hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={addTable}
                disabled={!newTable.number}
                className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Table
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQRModal && selectedTable && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-black text-gray-900">QR Code</h2>
              <button
                onClick={() => setShowQRModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="text-center mb-6">
              <p className="text-xl font-bold text-gray-900 mb-2">Table {selectedTable.number}</p>
              <p className="text-gray-600">Scan to order from this table</p>
            </div>

            <div className="bg-gray-100 p-8 rounded-2xl mb-6">
              <img
                src={getQRCodeUrl(selectedTable.number)}
                alt={`QR Code for Table ${selectedTable.number}`}
                className="w-full h-auto"
              />
            </div>

            <div className="space-y-3">
              <button
                onClick={() => downloadQRCode(selectedTable.number)}
                className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition"
              >
                Download QR Code
              </button>
              <button
                onClick={() => setShowQRModal(false)}
                className="w-full bg-gray-200 text-gray-700 py-4 rounded-2xl font-bold hover:bg-gray-300 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TableManagement;