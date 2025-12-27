import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, Clock } from 'lucide-react';

function OrderConfirmation({ clearCart }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderId, tableNumber } = location.state || {};
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  useEffect(() => {
    if (!orderId && countdown > 0) {
      const timer = setInterval(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }

    if (!orderId && countdown === 0) {
      navigate('/', { replace: true });
    }
  }, [orderId, countdown, navigate]);

  if (!orderId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
        <div className="bg-white rounded-3xl shadow-xl p-12 text-center max-w-2xl">
          <div className="bg-yellow-100 rounded-full p-8 w-32 h-32 mx-auto mb-8 flex items-center justify-center">
            <Clock size={64} className="text-yellow-600" />
          </div>
          <h2 className="text-4xl font-black text-gray-900 mb-4">No Order Found</h2>
          <p className="text-2xl text-gray-600 mb-8">Redirecting to menu in {countdown}s...</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white text-xl font-bold px-12 py-6 rounded-2xl hover:bg-blue-700 transition"
          >
            Go to Menu Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 md:p-12">
      <div className="max-w-4xl w-full">
        {/* SUCCESS CARD - HUGE */}
        <div className="bg-white rounded-3xl shadow-2xl p-12 mb-8 text-center border-t-8 border-green-500">
          {/* Success Icon - BIG */}
          <div className="mb-10 flex justify-center relative">
            <div className="absolute inset-0 bg-green-200 rounded-full animate-ping opacity-20"></div>
            <div className="relative bg-green-500 rounded-full p-10 shadow-2xl">
              <CheckCircle size={100} className="text-white" strokeWidth={3} />
            </div>
          </div>

          {/* Success Message - BOLD */}
          <h1 className="text-6xl md:text-7xl font-black text-gray-900 mb-4">
            Order Placed!
          </h1>
          <p className="text-3xl text-gray-600 mb-12 leading-relaxed">
            Your order has been successfully received
          </p>

          {/* Celebration Line */}
          <div className="flex justify-center gap-6 mb-12">
            <div className="text-6xl animate-bounce">🎉</div>
            <div className="text-6xl animate-bounce delay-75">🍕</div>
            <div className="text-6xl animate-bounce delay-150">🎊</div>
          </div>
        </div>

        {/* ORDER DETAILS - SPACIOUS */}
        <div className="bg-white rounded-3xl shadow-xl p-10 mb-8">
          <h3 className="text-3xl font-black text-gray-900 mb-8">Order Details</h3>
          
          <div className="space-y-6">
            {/* Order ID */}
            <div className="flex justify-between items-center p-6 bg-blue-50 rounded-2xl border-2 border-blue-200">
              <span className="text-2xl font-bold text-gray-700">Order ID</span>
              <span className="text-3xl font-black text-blue-600 font-mono">
                #{orderId.slice(-6).toUpperCase()}
              </span>
            </div>
            
            {/* Table Number */}
            <div className="flex justify-between items-center p-6 bg-blue-50 rounded-2xl border-2 border-blue-200">
              <span className="text-2xl font-bold text-gray-700">Table Number</span>
              <span className="text-4xl font-black text-gray-900">
                {tableNumber}
              </span>
            </div>
            
            {/* Estimated Time */}
            <div className="flex items-center gap-6 p-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl text-white">
              <Clock size={48} className="flex-shrink-0" strokeWidth={2.5} />
              <div className="text-left flex-1">
                <p className="text-xl font-bold mb-2">Estimated Time</p>
                <p className="text-4xl font-black">15-20 minutes</p>
              </div>
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS - LARGE */}
        <div className="space-y-5">
          <button
            onClick={() => navigate(`/tracking/${orderId}`)}
            className="w-full bg-blue-600 text-white py-8 rounded-3xl hover:bg-blue-700 transition-all text-2xl font-black shadow-xl hover:shadow-2xl transform hover:scale-[1.02] active:scale-95"
          >
            🔍 TRACK YOUR ORDER
          </button>
          
          <button
            onClick={() => navigate('/')}
            className="w-full bg-white text-gray-700 py-8 rounded-3xl hover:bg-gray-50 transition-all text-2xl font-black shadow-lg border-4 border-gray-200 hover:border-gray-300"
          >
            🍽️ ORDER MORE ITEMS
          </button>
        </div>

        {/* INFO TEXT */}
        <div className="text-center mt-10 bg-white rounded-2xl p-8 shadow-lg">
          <p className="text-xl text-gray-600 leading-relaxed">
            💡 <span className="font-bold">Tip:</span> You can track your order status in real-time. 
            We'll notify you when it's ready!
          </p>
        </div>
      </div>
    </div>
  );
}

export default OrderConfirmation;