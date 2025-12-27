import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { orderAPI } from '../services/api';

function CartPage({ cart, updateQuantity, removeFromCart, clearCart, cartTotal, tableNumber }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handlePlaceOrder = async () => {
    if (!tableNumber) {
      setError('Table number is missing. Please scan the QR code again.');
      setTimeout(() => navigate('/'), 3000);
      return;
    }

    if (cart.length === 0) {
      setError('Your cart is empty');
      return;
    }

    try {
      setLoading(true);
      setError('');

      // FIXED: Send _id as menuItemId for price validation
      const orderData = {
        tableNumber: parseInt(tableNumber, 10),
        items: cart.map(item => ({
          _id: item._id, // Menu item ID for validation
          name: item.name,
          price: parseFloat(item.price),
          quantity: parseInt(item.quantity, 10)
        }))
      };

      console.log('Placing order:', orderData);

      const response = await orderAPI.create(orderData);
      
      if (!response.data || !response.data._id) {
        throw new Error('Invalid response from server');
      }

      console.log('Order placed successfully:', response.data);

      clearCart();

      navigate('/confirmation', { 
        state: { 
          orderId: response.data._id,
          tableNumber: tableNumber 
        },
        replace: true
      });

    } catch (err) {
      console.error('Error placing order:', err);
      
      if (err.response?.status === 400) {
        setError(err.response.data.message || 'Invalid order data');
      } else if (err.response?.status === 404) {
        setError('Table not found. Please scan the QR code again.');
      } else if (!navigator.onLine) {
        setError('No internet connection. Please check your network.');
      } else {
        setError(err.response?.data?.message || 'Failed to place order. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClearCart = () => {
    if (showClearConfirm) {
      clearCart();
      setShowClearConfirm(false);
    } else {
      setShowClearConfirm(true);
      setTimeout(() => setShowClearConfirm(false), 3000);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b-4 border-blue-600 p-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center text-gray-700 hover:text-gray-900 text-xl font-bold"
          >
            <ArrowLeft size={28} className="mr-3" strokeWidth={2.5} />
            Back to Menu
          </button>
        </div>

        {/* Empty State */}
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <div className="bg-white rounded-full p-12 mb-8 shadow-xl">
            <ShoppingBag size={120} className="text-gray-300" />
          </div>
          <h2 className="text-5xl font-black text-gray-900 mb-4">Your cart is empty</h2>
          <p className="text-2xl text-gray-600 mb-12 text-center max-w-2xl leading-relaxed">
            Discover our delicious menu items and add them to your cart
          </p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white text-2xl font-black px-16 py-6 rounded-3xl hover:bg-blue-700 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105"
          >
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <div className="bg-white border-b-4 border-blue-600 sticky top-0 z-10 shadow-lg">
        <div className="container mx-auto px-6 md:px-12 py-8">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => navigate('/')}
              className="flex items-center text-gray-700 hover:text-gray-900 text-xl font-bold"
            >
              <ArrowLeft size={28} className="mr-3" strokeWidth={2.5} />
              Menu
            </button>
            <button
              onClick={handleClearCart}
              className={`px-8 py-4 rounded-2xl text-lg font-bold transition ${
                showClearConfirm
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {showClearConfirm ? 'Confirm Clear?' : 'Clear Cart'}
            </button>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-black text-gray-900 mb-3">Your Cart</h1>
          <p className="text-2xl text-gray-600">
            Table {tableNumber} • {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </p>
        </div>
      </div>

      {/* CART ITEMS */}
      <div className="container mx-auto px-6 md:px-12 py-10 pb-96">
        <div className="space-y-6">
          {cart.map(item => (
            <div key={item._id} className="bg-white rounded-3xl shadow-lg p-8 hover:shadow-xl transition">
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <h3 className="text-3xl font-black text-gray-900 mb-2">{item.name}</h3>
                  <p className="text-lg font-bold text-blue-600 uppercase tracking-wide">
                    {item.category}
                  </p>
                </div>
                <button
                  onClick={() => removeFromCart(item._id)}
                  className="text-red-500 hover:text-red-600 hover:bg-red-50 p-4 rounded-2xl transition"
                  aria-label="Remove item"
                >
                  <Trash2 size={28} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                {/* Quantity Controls */}
                <div className="flex items-center gap-4 bg-gray-100 rounded-2xl p-2">
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    className="bg-white p-4 hover:bg-gray-50 rounded-xl transition active:scale-95 shadow-md"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={24} strokeWidth={3} />
                  </button>
                  <span className="text-3xl font-black w-16 text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    className="bg-white p-4 hover:bg-gray-50 rounded-xl transition active:scale-95 shadow-md"
                    aria-label="Increase quantity"
                  >
                    <Plus size={24} strokeWidth={3} />
                  </button>
                </div>

                {/* Price */}
                <div className="text-right">
                  <p className="text-lg text-gray-500 mb-1">₨{item.price} × {item.quantity}</p>
                  <p className="text-4xl font-black text-blue-600">
                    ₨{(item.price * item.quantity).toFixed(0)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BOTTOM SUMMARY - FIXED */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t-4 border-blue-600 shadow-2xl">
        <div className="container mx-auto px-6 md:px-12 py-8">
          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border-l-8 border-red-500 p-6 rounded-2xl mb-6 flex items-start gap-4">
              <AlertCircle size={32} className="text-red-500 flex-shrink-0" />
              <div>
                <p className="text-xl font-bold text-red-800 mb-1">Error</p>
                <p className="text-lg text-red-600">{error}</p>
              </div>
            </div>
          )}

          {/* Summary Card */}
          <div className="bg-blue-50 rounded-3xl p-8 mb-6 border-2 border-blue-200">
            <div className="flex justify-between items-center mb-4">
              <span className="text-2xl font-bold text-gray-700">Subtotal</span>
              <span className="text-5xl font-black text-gray-900">₨{cartTotal}</span>
            </div>
            <div className="flex justify-between items-center text-lg">
              <span className="text-gray-600 font-medium">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </span>
              <span className="text-blue-600 font-bold">
                + Tax & service charges
              </span>
            </div>
          </div>

          {/* Place Order Button */}
          <button
            onClick={handlePlaceOrder}
            disabled={loading}
            className={`w-full py-8 rounded-3xl text-2xl font-black text-white transition-all transform shadow-xl ${
              loading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 hover:shadow-2xl hover:scale-[1.02] active:scale-95'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-4">
                <svg className="animate-spin h-8 w-8" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                PLACING ORDER...
              </span>
            ) : (
              `PLACE ORDER • ₨${cartTotal}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CartPage;