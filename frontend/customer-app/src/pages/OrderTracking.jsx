import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, ChefHat, CheckCircle, UtensilsCrossed } from 'lucide-react';
import { orderAPI } from '../services/api';
import { connectSocket, subscribeToOrderUpdates, unsubscribeFromOrderUpdates } from '../services/socket';

function OrderTracking() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrder();
    
    const socket = connectSocket();
    subscribeToOrderUpdates(orderId, (updatedOrder) => {
      setOrder(updatedOrder);
    });

    return () => {
      unsubscribeFromOrderUpdates();
    };
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const response = await orderAPI.getById(orderId);
      setOrder(response.data);
    } catch (err) {
      console.error('Error fetching order:', err);
      setError('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusStep = (status) => {
    const steps = ['pending', 'preparing', 'ready', 'served'];
    return steps.indexOf(status);
  };

  const statusConfig = {
    pending: {
      icon: Clock,
      color: 'yellow',
      bg: 'bg-yellow-100',
      text: 'text-yellow-600',
      border: 'border-yellow-500',
      label: 'Order Received'
    },
    preparing: {
      icon: ChefHat,
      color: 'blue',
      bg: 'bg-blue-100',
      text: 'text-blue-600',
      border: 'border-blue-500',
      label: 'Being Prepared'
    },
    ready: {
      icon: UtensilsCrossed,
      color: 'green',
      bg: 'bg-green-100',
      text: 'text-green-600',
      border: 'border-green-500',
      label: 'Ready to Serve'
    },
    served: {
      icon: CheckCircle,
      color: 'green',
      bg: 'bg-green-100',
      text: 'text-green-600',
      border: 'border-green-500',
      label: 'Served'
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-24 w-24 border-b-8 border-blue-600 mx-auto mb-8"></div>
          <p className="text-2xl font-bold text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
        <div className="text-center max-w-2xl">
          <h2 className="text-5xl font-black text-gray-900 mb-6">Order Not Found</h2>
          <p className="text-2xl text-gray-600 mb-10">{error || 'Unable to load order details'}</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white text-xl font-bold px-12 py-6 rounded-2xl hover:bg-blue-700 transition"
          >
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  const currentStatus = statusConfig[order.status];
  const StatusIcon = currentStatus.icon;
  const currentStep = getStatusStep(order.status);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER - BOLD */}
      <div className="bg-white border-b-4 border-blue-600 sticky top-0 z-10 shadow-lg">
        <div className="container mx-auto px-6 md:px-12 py-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center text-gray-700 hover:text-gray-900 text-xl font-bold mb-6"
          >
            <ArrowLeft size={28} className="mr-3" strokeWidth={2.5} />
            Back to Menu
          </button>
          <h1 className="text-5xl md:text-6xl font-black text-gray-900 mb-3">Track Your Order</h1>
          <p className="text-2xl text-gray-600">Table {order.tableNumber}</p>
        </div>
      </div>

      <div className="container mx-auto px-6 md:px-12 py-10 pb-8">
        {/* CURRENT STATUS - HUGE CARD */}
        <div className={`${currentStatus.bg} border-8 ${currentStatus.border} rounded-3xl p-12 mb-8`}>
          <div className="flex items-center gap-8 mb-6">
            <div className={`${currentStatus.bg} p-8 rounded-3xl shadow-xl`}>
              <StatusIcon size={80} className={currentStatus.text} strokeWidth={2.5} />
            </div>
            <div className="flex-1">
              <h2 className="text-5xl font-black text-gray-900 mb-3">{currentStatus.label}</h2>
              <p className={`${currentStatus.text} text-2xl font-bold uppercase tracking-wide`}>
                Status: {order.status}
              </p>
            </div>
          </div>
          
          {order.status !== 'served' && (
            <p className="text-xl text-gray-700 leading-relaxed">
              Your delicious food is on its way! We'll update you as soon as the status changes.
            </p>
          )}
          {order.status === 'served' && (
            <p className="text-xl text-gray-700 leading-relaxed">
              Enjoy your meal! 🍽️
            </p>
          )}
        </div>

        {/* STATUS TIMELINE - SPACIOUS */}
        <div className="bg-white rounded-3xl shadow-xl p-10 mb-8">
          <h3 className="text-3xl font-black text-gray-900 mb-8">Order Progress</h3>
          <div className="space-y-6">
            {Object.entries(statusConfig).map(([status, config], index) => {
              const Icon = config.icon;
              const isCompleted = index <= currentStep;
              const isCurrent = index === currentStep;

              return (
                <div key={status} className="flex items-center gap-6">
                  <div className={`p-6 rounded-2xl ${isCompleted ? config.bg : 'bg-gray-100'} shadow-lg`}>
                    <Icon 
                      size={40} 
                      className={isCompleted ? config.text : 'text-gray-400'}
                      strokeWidth={2.5}
                    />
                  </div>
                  <div className="flex-1">
                    <p className={`text-2xl font-bold ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                      {config.label}
                    </p>
                    {isCurrent && (
                      <p className="text-lg text-blue-600 font-bold mt-1">← Current Status</p>
                    )}
                  </div>
                  {isCompleted && (
                    <CheckCircle size={36} className="text-green-500" strokeWidth={2.5} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ORDER DETAILS - SPACIOUS */}
        <div className="bg-white rounded-3xl shadow-xl p-10 mb-8">
          <h3 className="text-3xl font-black text-gray-900 mb-8">Order Details</h3>
          
          <div className="mb-8 pb-8 border-b-4 border-gray-200">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <span className="text-xl text-gray-600 block mb-2">Order ID</span>
                <span className="text-2xl font-black font-mono text-gray-900">
                  #{orderId.slice(-6).toUpperCase()}
                </span>
              </div>
              <div>
                <span className="text-xl text-gray-600 block mb-2">Placed at</span>
                <span className="text-2xl font-black text-gray-900">
                  {new Date(order.createdAt).toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-5 mb-8">
            {order.items.map((item, index) => (
              <div key={index} className="flex justify-between items-center bg-gray-50 p-6 rounded-2xl">
                <div className="flex-1">
                  <span className="text-2xl font-bold text-gray-900">{item.name}</span>
                  <span className="text-xl text-gray-500 ml-4">×{item.quantity}</span>
                </div>
                <span className="text-2xl font-black text-blue-600">
                  ₨{item.price * item.quantity}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-8 border-t-4 border-blue-200 bg-blue-50 rounded-2xl p-8">
            <div className="flex justify-between items-center">
              <span className="text-3xl font-bold text-gray-700">Subtotal</span>
              <span className="text-5xl font-black text-blue-600">₨{order.subtotal}</span>
            </div>
            <p className="text-lg text-gray-600 mt-4">
              Tax & service charges will be added to your final bill
            </p>
          </div>
        </div>

        {/* CALL WAITER BUTTON - LARGE */}
        <button
          className="w-full bg-gray-800 text-white py-8 rounded-3xl hover:bg-gray-900 transition font-black text-2xl shadow-xl"
          onClick={() => alert('Waiter will be with you shortly!')}
        >
          📞 CALL WAITER
        </button>
      </div>
    </div>
  );
}

export default OrderTracking;