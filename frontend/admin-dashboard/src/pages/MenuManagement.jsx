import { useState, useEffect } from 'react';
import { UtensilsCrossed, Plus, Edit, Trash2, X, RefreshCw, Search } from 'lucide-react';
import { menuAPI, categoryAPI } from '../services/api';

function MenuManagement() {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    image: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [menuRes, catRes] = await Promise.all([
        menuAPI.getAll(),
        categoryAPI.getAll()
      ]);
      setMenuItems(menuRes.data);
      setCategories(catRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Failed to load menu data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await menuAPI.update(editingItem._id, formData);
        alert('Item updated successfully!');
      } else {
        await menuAPI.create(formData);
        alert('Item added successfully!');
      }
      setShowModal(false);
      setEditingItem(null);
      setFormData({ name: '', category: '', price: '', image: '' });
      fetchData();
    } catch (error) {
      console.error('Error saving item:', error);
      alert('Failed to save item');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      price: item.price,
      image: item.image || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this item?')) return;
    try {
      await menuAPI.delete(id);
      alert('Item deleted successfully!');
      fetchData();
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Failed to delete item');
    }
  };

  const filteredItems = menuItems.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-24 w-24 border-b-8 border-blue-600 mx-auto mb-8"></div>
          <p className="text-2xl font-bold text-gray-600">Loading Menu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 md:px-12 py-10">
        {/* HEADER */}
        <div className="mb-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-6xl md:text-7xl font-black text-gray-900 mb-4">Menu Management</h1>
              <p className="text-3xl text-gray-600">Manage menu items and categories</p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={fetchData}
                className="flex items-center gap-3 bg-gray-200 hover:bg-gray-300 text-gray-700 px-8 py-5 rounded-3xl text-xl font-black shadow-lg transition-all"
              >
                <RefreshCw size={28} />
                Refresh
              </button>
              <button
                onClick={() => {
                  setEditingItem(null);
                  setFormData({ name: '', category: '', price: '', image: '' });
                  setShowModal(true);
                }}
                className="flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-10 py-5 rounded-3xl text-xl font-black shadow-xl hover:shadow-2xl transition-all transform hover:scale-105"
              >
                <Plus size={28} />
                Add Item
              </button>
            </div>
          </div>
        </div>

        {/* SEARCH & FILTERS */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={24} />
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-14 pr-4 py-5 text-xl border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-600"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-6 py-5 text-xl border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-600 font-bold"
            >
              <option value="All">All Categories</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* MENU ITEMS GRID */}
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-xl p-16 text-center">
            <UtensilsCrossed size={80} className="mx-auto text-gray-300 mb-6" />
            <p className="text-2xl font-bold text-gray-500 mb-2">No items found</p>
            <p className="text-lg text-gray-400">Add items to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredItems.map(item => (
              <div key={item._id} className="bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all hover:-translate-y-2">
                {/* Image */}
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-full h-64 object-cover" />
                ) : (
                  <div className="w-full h-64 bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                    <span className="text-white text-7xl font-black">{item.name.charAt(0)}</span>
                  </div>
                )}

                {/* Content */}
                <div className="p-6">
                  <p className="text-sm font-bold text-blue-600 uppercase mb-2">{item.category}</p>
                  <h3 className="text-2xl font-black text-gray-900 mb-4">{item.name}</h3>
                  <p className="text-4xl font-black text-blue-600 mb-6">PKR {item.price}</p>

                  {/* Actions */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleEdit(item)}
                      className="flex-1 bg-blue-100 text-blue-600 py-4 rounded-2xl font-bold hover:bg-blue-200 transition flex items-center justify-center gap-2"
                    >
                      <Edit size={20} />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="flex-1 bg-red-100 text-red-600 py-4 rounded-2xl font-bold hover:bg-red-200 transition flex items-center justify-center gap-2"
                    >
                      <Trash2 size={20} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ADD/EDIT MODAL */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-4xl font-black text-gray-900">
                  {editingItem ? 'Edit Item' : 'Add New Item'}
                </h2>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setEditingItem(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={32} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-xl font-bold text-gray-700 mb-3">Item Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-6 py-4 text-xl border-2 border-gray-300 rounded-2xl focus:outline-none focus:border-blue-600"
                    placeholder="e.g., Margherita Pizza"
                  />
                </div>

                <div>
                  <label className="block text-xl font-bold text-gray-700 mb-3">Category *</label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-6 py-4 text-xl border-2 border-gray-300 rounded-2xl focus:outline-none focus:border-blue-600"
                  >
                    <option value="">Select Category</option>
                    {categories.map(cat => (
                      <option key={cat._id} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xl font-bold text-gray-700 mb-3">Price (PKR) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-6 py-4 text-xl border-2 border-gray-300 rounded-2xl focus:outline-none focus:border-blue-600"
                    placeholder="e.g., 450"
                  />
                </div>

                <div>
                  <label className="block text-xl font-bold text-gray-700 mb-3">Image URL (optional)</label>
                  <input
                    type="url"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="w-full px-6 py-4 text-xl border-2 border-gray-300 rounded-2xl focus:outline-none focus:border-blue-600"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingItem(null);
                    }}
                    className="flex-1 bg-gray-200 text-gray-700 py-5 rounded-2xl text-xl font-bold hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white py-5 rounded-2xl text-xl font-bold hover:bg-blue-700 transition"
                  >
                    {editingItem ? 'Update Item' : 'Add Item'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MenuManagement;