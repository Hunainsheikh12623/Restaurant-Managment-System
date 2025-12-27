import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, X, AlertCircle, Plus } from 'lucide-react';
import { menuAPI, categoryAPI } from '../services/api';

function MenuPage({ cart, addToCart, cartCount, cartTotal, tableNumber }) {
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedItem, setAddedItem] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [menuResponse, categoryResponse] = await Promise.all([
        menuAPI.getAll(),
        categoryAPI.getAll()
      ]);

      setMenuItems(menuResponse.data);
      setCategories(['All', ...categoryResponse.data.map(cat => cat.name)]);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load menu. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (item) => {
    addToCart(item);
    setAddedItem(item._id);
    setTimeout(() => setAddedItem(null), 600);
  };

  const filteredItems = menuItems.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (!tableNumber) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-lg w-full text-center border-2 border-blue-100">
          <div className="bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl p-8 w-28 h-28 mx-auto mb-6 flex items-center justify-center">
            <AlertCircle size={56} className="text-blue-600" />
          </div>
          <h1 className="text-4xl font-black text-gray-900 mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Welcome!
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed">
            Please scan the QR code on your table to start ordering
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-lg w-full text-center border-2 border-red-100">
          <AlertCircle size={64} className="text-red-500 mx-auto mb-6" />
          <h2 className="text-3xl font-black text-gray-900 mb-4">Oops!</h2>
          <p className="text-lg text-gray-600 mb-6">{error}</p>
          <button
            onClick={fetchData}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-lg font-bold px-10 py-4 rounded-2xl hover:shadow-lg transition transform hover:scale-105"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      
      {/* HEADER - REDESIGNED */}
      <div className="bg-white sticky top-0 z-20 shadow-lg border-b-2 border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          
          {/* Top Row */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl lg:text-5xl font-black text-gray-900 mb-2 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Our Menu
              </h1>
              <div className="inline-flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-full shadow-lg">
                <span className="text-lg font-bold">Table {tableNumber}</span>
              </div>
            </div>
            
            <button
              onClick={() => navigate('/cart')}
              className="relative bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 rounded-2xl shadow-lg hover:shadow-xl transition transform hover:scale-105"
            >
              <ShoppingCart size={28} strokeWidth={2.5} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-sm font-bold rounded-full h-8 w-8 flex items-center justify-center shadow-lg">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={22} />
            <input
              type="text"
              placeholder="Search for delicious food..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-12 py-4 text-lg rounded-2xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={22} />
              </button>
            )}
          </div>

          {/* Categories */}
          <div className="overflow-x-auto hide-scrollbar pb-2">
            <div className="flex gap-3">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-5 py-2.5 rounded-xl whitespace-nowrap text-base font-bold transition-all ${
                    selectedCategory === category
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg scale-105'
                      : 'bg-white text-gray-700 hover:bg-gray-50 shadow border border-gray-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MENU ITEMS - REDESIGNED */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-32">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-lg p-5 animate-pulse border border-gray-100">
                <div className="bg-gray-200 h-48 rounded-xl mb-4"></div>
                <div className="bg-gray-200 h-6 rounded mb-3"></div>
                <div className="bg-gray-200 h-5 rounded w-2/3 mb-4"></div>
                <div className="bg-gray-200 h-12 rounded-xl"></div>
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-20">
            <div className="bg-gradient-to-br from-gray-100 to-gray-50 rounded-2xl p-12 w-32 h-32 mx-auto mb-6 flex items-center justify-center">
              <Search size={56} className="text-gray-400" />
            </div>
            <h3 className="text-3xl font-black text-gray-800 mb-3">No items found</h3>
            <p className="text-lg text-gray-500 mb-6">Try searching for something else</p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-blue-600 hover:text-blue-700 text-lg font-bold"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map(item => (
              <div 
                key={item._id} 
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100"
              >
                {/* Image */}
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center">
                    <span className="text-white text-6xl font-black">
                      {item.name.charAt(0)}
                    </span>
                  </div>
                )}

                {/* Content */}
                <div className="p-5">
                  <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">
                    {item.category}
                  </p>
                  <h3 className="text-xl font-black text-gray-900 mb-4 leading-tight">
                    {item.name}
                  </h3>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-3xl font-black text-blue-600">
                      ₨{item.price}
                    </span>
                    <button
                      onClick={() => handleAddToCart(item)}
                      disabled={addedItem === item._id}
                      className={`px-5 py-3 rounded-xl text-base font-black transition-all transform shadow-md ${
                        addedItem === item._id
                          ? 'bg-green-500 text-white scale-110 shadow-lg'
                          : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-lg hover:scale-105 active:scale-95'
                      }`}
                    >
                      {addedItem === item._id ? (
                        '✓ Added'
                      ) : (
                        <span className="flex items-center gap-1.5">
                          <Plus size={18} />
                          Add
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FLOATING CART BUTTON - REDESIGNED */}
      {cartCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white via-white to-transparent z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => navigate('/cart')}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-5 rounded-2xl hover:shadow-2xl transition-all font-black text-xl shadow-xl flex items-center justify-between px-8 transform hover:scale-[1.02]"
            >
              <span className="flex items-center gap-3">
                <ShoppingCart size={28} />
                <span>{cartCount} {cartCount === 1 ? 'item' : 'items'}</span>
              </span>
              <span>VIEW CART</span>
              <span>₨{cartTotal}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MenuPage;