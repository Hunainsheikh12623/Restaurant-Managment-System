import { useState, useEffect } from 'react';
import { Clock, ChefHat, CheckCircle, UtensilsCrossed, Archive, RefreshCw, Sparkles, ArrowRight } from 'lucide-react';
import { orderAPI } from '../services/api';
import { subscribeToNewOrders, subscribeToOrderUpdates, emitOrderUpdate } from '../services/socket';

function OrdersManagement() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});

  useEffect(() => {
    fetchOrders();
    
    subscribeToNewOrders((newOrder) => {
      setOrders(prev => [newOrder, ...prev]);
    });

    subscribeToOrderUpdates((updatedOrder) => {
      setOrders(prev => 
        prev.map(order => order._id === updatedOrder._id ? updatedOrder : order)
      );
    });
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await orderAPI.getAll();
      const activeOrders = response.data.filter(order => !order.archived);
      setOrders(activeOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdating(prev => ({ ...prev, [orderId]: true }));
      const response = await orderAPI.updateStatus(orderId, newStatus);
      
      setOrders(prev => 
        prev.map(order => order._id === orderId ? response.data : order)
      );
      
      emitOrderUpdate(response.data);
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status');
    } finally {
      setUpdating(prev => ({ ...prev, [orderId]: false }));
    }
  };

  const archiveOrder = async (orderId) => {
    if (!confirm('Archive this order?')) return;
    
    try {
      await orderAPI.archive(orderId);
      setOrders(prev => prev.filter(order => order._id !== orderId));
    } catch (error) {
      console.error('Error archiving order:', error);
      alert('Failed to archive order');
    }
  };

  const statusConfig = {
    pending: { 
      gradient: 'from-amber-500 to-orange-500',
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      icon: Clock,
      label: 'Pending',
      next: 'preparing',
      buttonGradient: 'from-blue-500 to-indigo-600',
      buttonText: 'Start Preparing'
    },
    preparing: { 
      gradient: 'from-blue-500 to-indigo-500',
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      icon: ChefHat,
      label: 'Preparing',
      next: 'ready',
      buttonGradient: 'from-green-500 to-emerald-600',
      buttonText: 'Mark as Ready'
    },
    ready: { 
      gradient: 'from-green-500 to-emerald-500',
      bg: 'bg-green-50',
      text: 'text-green-700',
      icon: UtensilsCrossed,
      label: 'Ready',
      next: 'served',
      buttonGradient: 'from-purple-500 to-pink-600',
      buttonText: 'Mark as Served'
    },
    served: { 
      gradient: 'from-gray-500 to-slate-500',
      bg: 'bg-gray-50',
      text: 'text-gray-700',
      icon: CheckCircle,
      label: 'Served',
      next: null,
      buttonGradient: null,
      buttonText: null
    },
  };

  const filteredOrders = orders.filter(order => 
    filter === 'all' || order.status === filter
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="relative mb-8">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200 mx-auto"></div>
            <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-blue-600 absolute top-0 left-1/2 -translate-x-1/2"></div>
          </div>
          <p className="text-xl font-bold text-gray-700">Loading Orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* HEADER */}
        <div className="mb-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-5xl lg:text-6xl font-black text-gray-900 mb-3 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Orders
              </h1>
              <p className="text-xl text-gray-600 font-medium">Manage and track all orders</p>
            </div>
            <button
              onClick={fetchOrders}
              className="flex items-center gap-2 bg-white text-gray-700 px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all border border-gray-200"
            >
              <RefreshCw size={20} />
              Refresh
            </button>
          </div>
        </div>

        {/* FILTER TABS - REDESIGNED */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
          {['all', 'pending', 'preparing', 'ready', 'served'].map(status => {
            const count = status === 'all' 
              ? orders.length 
              : orders.filter(o => o.status === status).length;
            const config = status !== 'all' ? statusConfig[status] : null;
            
            return (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`relative px-5 py-2.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                  filter === status
                    ? `bg-gradient-to-r ${config?.gradient || 'from-blue-500 to-indigo-600'} text-white shadow-lg scale-105`
                    : 'bg-white text-gray-700 hover:bg-gray-50 shadow border border-gray-200'
                }`}
              >
                <span className="text-sm uppercase tracking-wide">{status}</span>
                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-black ${
                  filter === status ? 'bg-white/20' : 'bg-gray-100'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* ORDERS GRID - REDESIGNED */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-16 text-center">
            <div className="bg-gradient-to-br from-gray-100 to-gray-50 w-24 h-24 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <UtensilsCrossed size={48} className="text-gray-400" />
            </div>
            <p className="text-2xl font-bold text-gray-500 mb-2">
              No {filter !== 'all' ? filter : ''} orders
            </p>
            <p className="text-gray-400">Orders will appear here</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredOrders.map(order => {
              const config = statusConfig[order.status];
              const StatusIcon = config.icon;
              const isUpdating = updating[order._id];
              
              return (
                <div 
                  key={order._id} 
                  className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
                >
                  {/* STATUS HEADER - SMALLER */}
                  <div className={`bg-gradient-to-r ${config.gradient} p-4 relative overflow-hidden`}>
                    <div className="absolute top-0 right-0 w-24 h-24 bg-white opacity-10 rounded-full -mr-12 -mt-12"></div>
                    <div className="relative z-10 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
                          <StatusIcon size={20} className="text-white" strokeWidth={2.5} />
                        </div>
                        <div className="text-white">
                          <p className="text-xs font-semibold opacity-90">Status</p>
                          <p className="text-base font-black uppercase">{config.label}</p>
                        </div>
                      </div>
                      <div className="bg-white text-gray-900 w-11 h-11 rounded-lg flex items-center justify-center shadow-md">
                        <p className="text-xl font-black">{order.tableNumber}</p>
                      </div>
                    </div>
                  </div>

                  {/* ORDER CONTENT - BETTER SPACING */}
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                      <div>
                        <p className="text-lg font-black text-gray-900">Table {order.tableNumber}</p>
                        <p className="text-sm text-gray-500 font-medium mt-0.5">
                          {new Date(order.createdAt).toLocaleTimeString('en-US', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                      </div>
                      {order.status === 'pending' && (
                        <div className="flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-lg">
                          <Sparkles size={12} />
                          <span>NEW</span>
                        </div>
                      )}
                    </div>

                    {/* ITEMS - COMPACT */}
                    <div className="mb-4 space-y-2 max-h-40 overflow-y-auto">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center py-2 px-3 bg-gray-50 rounded-lg">
                          <span className="text-sm text-gray-700 font-semibold flex items-center gap-2">
                            <span className="inline-flex items-center justify-center w-6 h-6 bg-white text-gray-700 rounded-lg text-xs font-bold shadow-sm">
                              {item.quantity}
                            </span>
                            {item.name}
                          </span>
                          <span className="text-sm font-black text-gray-900">
                            PKR {(item.price * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* TOTAL - CLEANER */}
                    <div className="bg-gradient-to-br from-gray-50 to-white p-4 rounded-xl mb-4 border border-gray-100">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-bold text-gray-600">Total Amount</span>
                        <span className="text-2xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                          PKR {order.subtotal.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* ACTIONS - BETTER BUTTONS */}
                    <div className="space-y-2">
                      {config.next && (
                        <button
                          onClick={() => updateOrderStatus(order._id, config.next)}
                          disabled={isUpdating}
                          className={`w-full py-3 rounded-xl font-bold text-white transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 ${
                            isUpdating
                              ? 'bg-gray-400 cursor-not-allowed'
                              : `bg-gradient-to-r ${config.buttonGradient} hover:-translate-y-0.5`
                          }`}
                        >
                          {isUpdating ? (
                            <>
                              <RefreshCw size={16} className="animate-spin" />
                              Updating...
                            </>
                          ) : (
                            <>
                              {config.buttonText}
                              <ArrowRight size={16} />
                            </>
                          )}
                        </button>
                      )}
                      
                      {order.status === 'served' && (
                        <button
                          onClick={() => archiveOrder(order._id)}
                          className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200 transition-all flex items-center justify-center gap-2 border border-gray-200"
                        >
                          <Archive size={16} />
                          Archive Order
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrdersManagement;