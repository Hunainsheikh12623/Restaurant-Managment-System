import { useState, useEffect } from 'react';
import { Receipt, CreditCard, DollarSign, CheckCircle, X, Search, Printer } from 'lucide-react';
import { orderAPI, billingAPI, tableAPI } from '../services/api';

function BillingPage() {
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [orders, setOrders] = useState([]);
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      const response = await tableAPI.getAll();
      const occupiedTables = response.data.filter(t => t.isOccupied);
      setTables(occupiedTables);
    } catch (error) {
      console.error('Error fetching tables:', error);
      alert('Failed to load tables');
    }
  };

  const fetchTableOrders = async (tableNumber) => {
    try {
      setLoading(true);
      setSelectedTable(tableNumber);
      
      // FIXED: Use correct endpoint
      const response = await orderAPI.getByTable(tableNumber);
      const servedOrders = response.data.filter(o => o.status === 'served' && !o.archived);
      setOrders(servedOrders);
      
      // Check if bill already exists
      const billsResponse = await billingAPI.getByTable(tableNumber);
      const unpaidBill = billsResponse.data.bills?.find(b => b.paymentStatus === 'unpaid');
      
      if (unpaidBill) {
        setBill(unpaidBill);
      } else {
        setBill(null);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      alert('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const generateBill = async () => {
    if (orders.length === 0) {
      alert('No served orders to bill');
      return;
    }

    try {
      setLoading(true);
      
      // FIXED: Call backend API to generate bill
      const response = await billingAPI.generateByTable(selectedTable, {
        taxPercent: 5,
        servicePercent: 10
      });

      setBill(response.data.bill);
      setShowPaymentModal(true);
      
    } catch (error) {
      console.error('Error generating bill:', error);
      
      if (error.response?.status === 200) {
        // Bill already exists
        setBill(error.response.data.bills[0]);
        setShowPaymentModal(true);
      } else {
        alert(error.response?.data?.message || 'Failed to generate bill');
      }
    } finally {
      setLoading(false);
    }
  };

  const processPayment = async () => {
    if (!bill || !bill._id) {
      alert('No bill to process');
      return;
    }

    try {
      setLoading(true);
      
      // FIXED: Use correct endpoint
      await billingAPI.processPayment(bill._id, { 
        paymentMethod 
      });

      alert(`Payment of PKR ${bill.total.toFixed(0)} received successfully!`);
      
      // Reset state
      setShowPaymentModal(false);
      setBill(null);
      setOrders([]);
      setSelectedTable(null);
      
      // Refresh tables
      await fetchTables();
      
    } catch (error) {
      console.error('Error processing payment:', error);
      alert(error.response?.data?.message || 'Failed to process payment');
    } finally {
      setLoading(false);
    }
  };

  const printBill = () => {
    window.print();
  };

  const filteredTables = tables.filter(t => 
    t.tableNumber.toString().toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 md:px-12 py-10">
        {/* HEADER */}
        <div className="mb-12">
          <h1 className="text-6xl md:text-7xl font-black text-gray-900 mb-4">Billing</h1>
          <p className="text-3xl text-gray-600">Process payments and generate bills</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT: TABLE SELECTION */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-xl p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-black text-gray-900">Occupied Tables</h2>
                <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-2xl text-2xl font-black shadow-lg">
                  {tables.length}
                </div>
              </div>

              {/* SEARCH */}
              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search table..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-500"
                />
              </div>

              {/* TABLE LIST */}
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {filteredTables.length === 0 ? (
                  <div className="text-center py-8">
                    <Receipt size={48} className="mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500 font-semibold">No occupied tables</p>
                  </div>
                ) : (
                  filteredTables.map(table => (
                    <button
                      key={table._id}
                      onClick={() => fetchTableOrders(table.tableNumber)}
                      className={`w-full p-4 rounded-2xl font-bold transition-all ${
                        selectedTable === table.tableNumber
                          ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                          : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                            selectedTable === table.tableNumber ? 'bg-white/20' : 'bg-white'
                          }`}>
                            <span className={`text-xl font-black ${
                              selectedTable === table.tableNumber ? 'text-white' : 'text-orange-600'
                            }`}>
                              {table.tableNumber}
                            </span>
                          </div>
                          <div className="text-left">
                            <p className="text-sm opacity-90">Table {table.tableNumber}</p>
                          </div>
                        </div>
                        {selectedTable === table.tableNumber && (
                          <CheckCircle size={20} />
                        )}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: BILL DETAILS */}
          <div className="lg:col-span-2">
            {!selectedTable ? (
              <div className="bg-white rounded-3xl shadow-xl p-16 text-center">
                <div className="bg-gray-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Receipt size={48} className="text-gray-400" />
                </div>
                <p className="text-2xl font-bold text-gray-500 mb-2">Select a table</p>
                <p className="text-gray-400">Choose a table to view orders and generate bill</p>
              </div>
            ) : loading ? (
              <div className="bg-white rounded-3xl shadow-xl p-16 text-center">
                <div className="relative">
                  <div className="animate-spin rounded-full h-16 w-16 border-8 border-orange-200 mx-auto"></div>
                  <div className="animate-spin rounded-full h-16 w-16 border-t-8 border-orange-600 absolute top-0 left-1/2 -translate-x-1/2"></div>
                </div>
                <p className="text-xl font-bold text-gray-700 mt-6">Loading...</p>
              </div>
            ) : (
              <div className="bg-white rounded-3xl shadow-xl p-8">
                <div className="flex items-center justify-between mb-8 pb-6 border-b-2 border-gray-100">
                  <div>
                    <h2 className="text-3xl font-black text-gray-900">Table {selectedTable}</h2>
                    <p className="text-sm text-gray-500 font-semibold mt-1">
                      {orders.length} {orders.length === 1 ? 'order' : 'orders'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500 font-semibold mb-1">Date</p>
                    <p className="text-lg font-black text-gray-900">
                      {new Date().toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {orders.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-xl font-bold text-gray-500 mb-2">No served orders</p>
                    <p className="text-gray-400">Orders must be marked as "served" before billing</p>
                  </div>
                ) : bill ? (
                  <>
                    {/* EXISTING BILL */}
                    <div className="mb-6 space-y-3 max-h-[400px] overflow-y-auto">
                      {bill.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center font-black">
                              {item.quantity}
                            </div>
                            <div>
                              <p className="font-bold text-gray-900">{item.name}</p>
                              <p className="text-sm text-gray-500">PKR {item.price} each</p>
                            </div>
                          </div>
                          <p className="text-xl font-black text-gray-900">
                            PKR {(item.price * item.quantity).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* TOTALS */}
                    <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-2xl mb-6">
                      <div className="space-y-3">
                        <div className="flex justify-between text-gray-700">
                          <span className="font-semibold">Subtotal</span>
                          <span className="font-bold">PKR {bill.subtotal.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-gray-700">
                          <span className="font-semibold">Tax</span>
                          <span className="font-bold">PKR {bill.tax.toFixed(0)}</span>
                        </div>
                        <div className="flex justify-between text-gray-700">
                          <span className="font-semibold">Service Charge</span>
                          <span className="font-bold">PKR {bill.serviceCharge.toFixed(0)}</span>
                        </div>
                        <div className="pt-3 border-t-2 border-gray-200 flex justify-between items-center">
                          <span className="text-xl font-black text-gray-900">Grand Total</span>
                          <span className="text-3xl font-black bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                            PKR {bill.total.toFixed(0)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* ACTIONS */}
                    <div className="flex gap-3">
                      <button
                        onClick={printBill}
                        className="flex-1 bg-gray-100 text-gray-700 py-4 rounded-2xl font-bold hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
                      >
                        <Printer size={20} />
                        Print Bill
                      </button>
                      <button
                        onClick={() => setShowPaymentModal(true)}
                        className="flex-[2] bg-gradient-to-r from-orange-600 to-red-600 text-white py-4 rounded-2xl font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                      >
                        <CreditCard size={20} />
                        Process Payment
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    {/* PREVIEW - NO BILL YET */}
                    <div className="mb-6 space-y-3 max-h-[400px] overflow-y-auto">
                      {orders.flatMap(order => 
                        order.items.map((item, idx) => (
                          <div key={`${order._id}-${idx}`} className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center font-black">
                                {item.quantity}
                              </div>
                              <div>
                                <p className="font-bold text-gray-900">{item.name}</p>
                                <p className="text-sm text-gray-500">PKR {item.price} each</p>
                              </div>
                            </div>
                            <p className="text-xl font-black text-gray-900">
                              PKR {(item.price * item.quantity).toLocaleString()}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* ESTIMATED TOTALS */}
                    <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-2xl mb-6">
                      <div className="space-y-3">
                        {(() => {
                          const subtotal = orders.reduce((sum, o) => sum + o.subtotal, 0);
                          const tax = subtotal * 0.05;
                          const service = subtotal * 0.10;
                          const total = subtotal + tax + service;
                          
                          return (
                            <>
                              <div className="flex justify-between text-gray-700">
                                <span className="font-semibold">Subtotal</span>
                                <span className="font-bold">PKR {subtotal.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between text-gray-700">
                                <span className="font-semibold">Tax (5%)</span>
                                <span className="font-bold">PKR {tax.toFixed(0)}</span>
                              </div>
                              <div className="flex justify-between text-gray-700">
                                <span className="font-semibold">Service Charge (10%)</span>
                                <span className="font-bold">PKR {service.toFixed(0)}</span>
                              </div>
                              <div className="pt-3 border-t-2 border-gray-200 flex justify-between items-center">
                                <span className="text-xl font-black text-gray-900">Estimated Total</span>
                                <span className="text-3xl font-black bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                                  PKR {total.toFixed(0)}
                                </span>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>

                    {/* GENERATE BILL BUTTON */}
                    <button
                      onClick={generateBill}
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-2xl font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                    >
                      <Receipt size={20} />
                      Generate Bill
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* PAYMENT MODAL */}
        {showPaymentModal && bill && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-8 max-w-md w-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-black text-gray-900">Process Payment</h2>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="bg-gradient-to-br from-orange-50 to-red-50 p-6 rounded-2xl mb-6">
                <p className="text-sm text-gray-600 font-semibold mb-2">Total Amount</p>
                <p className="text-5xl font-black bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                  PKR {bill.total.toFixed(0)}
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-3">Payment Method</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'cash', label: 'Cash', icon: DollarSign },
                    { value: 'card', label: 'Card', icon: CreditCard },
                    { value: 'easypaisa', label: 'Easypaisa', icon: DollarSign },
                    { value: 'jazzcash', label: 'JazzCash', icon: DollarSign },
                  ].map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      onClick={() => setPaymentMethod(value)}
                      className={`p-4 rounded-xl font-bold transition-all ${
                        paymentMethod === value
                          ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <Icon size={24} className="mx-auto mb-2" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={processPayment}
                disabled={loading}
                className={`w-full py-4 rounded-2xl font-bold text-white transition-all ${
                  loading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-orange-600 to-red-600 hover:shadow-lg'
                }`}
              >
                {loading ? 'Processing...' : `Confirm Payment - PKR ${bill.total.toFixed(0)}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default BillingPage;