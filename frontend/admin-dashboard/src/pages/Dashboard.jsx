import { useState, useEffect } from 'react';
import { 
  DollarSign, 
  ShoppingBag, 
  Table2, 
  Clock,
  TrendingUp,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Package,
  ChefHat,
  Sparkles
} from 'lucide-react';
import { orderAPI, tableAPI, revenueAPI } from '../services/api';
import { subscribeToNewOrders, subscribeToOrderUpdates } from '../services/socket';

function Dashboard() {
  const [stats, setStats] = useState({
    todayRevenue: 0,
    activeOrders: 0,
    occupiedTables: 0,
    totalTables: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    
    subscribeToNewOrders((order) => {
      setRecentOrders(prev => [order, ...prev].slice(0, 6));
      fetchDashboardData();
    });

    subscribeToOrderUpdates((order) => {
      setRecentOrders(prev => 
        prev.map(o => o._id === order._id ? order : o)
      );
      fetchDashboardData();
    });
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const today = new Date().toISOString().slice(0, 10);

      const [ordersRes, tablesRes, revenueRes] = await Promise.all([
        orderAPI.getAll(),
        tableAPI.getAll(),
        revenueAPI.getDaily(today).catch(() => ({ data: { totalRevenue: 0 } }))
      ]);

      const activeOrders = ordersRes.data.filter(o => !o.archived);
      const occupiedTables = tablesRes.data.filter(t => t.isOccupied);

      setStats({
        todayRevenue: revenueRes.data.totalRevenue || 0,
        activeOrders: activeOrders.length,
        occupiedTables: occupiedTables.length,
        totalTables: tablesRes.data.length,
      });

      setRecentOrders(activeOrders.slice(0, 6));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statusConfig = {
    pending: { 
      bg: 'bg-amber-50', 
      text: 'text-amber-700', 
      dot: 'bg-amber-500',
      icon: Clock,
      label: 'Pending',
      gradient: 'from-amber-400 to-orange-500'
    },
    preparing: { 
      bg: 'bg-blue-50', 
      text: 'text-blue-700', 
      dot: 'bg-blue-500',
      icon: ChefHat,
      label: 'Preparing',
      gradient: 'from-blue-400 to-indigo-500'
    },
    ready: { 
      bg: 'bg-green-50', 
      text: 'text-green-700', 
      dot: 'bg-green-500',
      icon: Package,
      label: 'Ready',
      gradient: 'from-green-400 to-emerald-500'
    },
    served: { 
      bg: 'bg-gray-50', 
      text: 'text-gray-700', 
      dot: 'bg-gray-500',
      icon: ShoppingBag,
      label: 'Served',
      gradient: 'from-gray-400 to-slate-500'
    },
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="relative mb-8">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200 mx-auto"></div>
            <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-blue-600 absolute top-0 left-1/2 -translate-x-1/2"></div>
          </div>
          <p className="text-xl font-bold text-gray-700">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* HEADER */}
        <div className="mb-10">
          <h1 className="text-5xl lg:text-6xl font-black text-gray-900 mb-3 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-xl text-gray-600 font-medium">
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>

        {/* STATS GRID - REDESIGNED */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          
          {/* Today's Revenue */}
          <div className="group relative bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full -mr-16 -mt-16 opacity-50"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg">
                  <DollarSign size={24} className="text-white" strokeWidth={2.5} />
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                  <ArrowUpRight size={14} />
                  <span>12%</span>
                </div>
              </div>
              <p className="text-sm font-semibold text-gray-500 mb-1">Today's Revenue</p>
              <p className="text-3xl font-black text-gray-900 mb-1">
                PKR {stats.todayRevenue.toLocaleString()}
              </p>
              <p className="text-xs text-gray-400">vs yesterday PKR 8,500</p>
            </div>
          </div>

          {/* Active Orders */}
          <div className="group relative bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full -mr-16 -mt-16 opacity-50"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                  <ShoppingBag size={24} className="text-white" strokeWidth={2.5} />
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                  <Clock size={14} />
                  <span>Live</span>
                </div>
              </div>
              <p className="text-sm font-semibold text-gray-500 mb-1">Active Orders</p>
              <p className="text-3xl font-black text-gray-900 mb-1">{stats.activeOrders}</p>
              <p className="text-xs text-gray-400">orders in progress</p>
            </div>
          </div>

          {/* Tables Status */}
          <div className="group relative bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-100 to-fuchsia-100 rounded-full -mr-16 -mt-16 opacity-50"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-fuchsia-600 rounded-xl shadow-lg">
                  <Table2 size={24} className="text-white" strokeWidth={2.5} />
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-purple-600 bg-purple-50 px-2.5 py-1 rounded-full">
                  <Users size={14} />
                  <span>{Math.round((stats.occupiedTables / stats.totalTables) * 100)}%</span>
                </div>
              </div>
              <p className="text-sm font-semibold text-gray-500 mb-1">Tables Occupied</p>
              <p className="text-3xl font-black text-gray-900 mb-1">
                {stats.occupiedTables}/{stats.totalTables}
              </p>
              <p className="text-xs text-gray-400">tables currently in use</p>
            </div>
          </div>

          {/* Average Time */}
          <div className="group relative bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-100 to-amber-100 rounded-full -mr-16 -mt-16 opacity-50"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl shadow-lg">
                  <Clock size={24} className="text-white" strokeWidth={2.5} />
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full">
                  <ArrowDownRight size={14} />
                  <span>5%</span>
                </div>
              </div>
              <p className="text-sm font-semibold text-gray-500 mb-1">Avg. Prep Time</p>
              <p className="text-3xl font-black text-gray-900 mb-1">18 min</p>
              <p className="text-xs text-gray-400">target: 15 minutes</p>
            </div>
          </div>
        </div>

        {/* RECENT ORDERS - REDESIGNED */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 lg:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-1 h-8 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full"></div>
              <h2 className="text-2xl lg:text-3xl font-black text-gray-900">Recent Orders</h2>
            </div>
            <span className="text-sm text-gray-500 font-medium bg-gray-50 px-3 py-1.5 rounded-full">
              Last 6 orders
            </span>
          </div>
          
          {recentOrders.length === 0 ? (
            <div className="text-center py-16">
              <div className="bg-gradient-to-br from-gray-100 to-gray-50 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ShoppingBag size={40} className="text-gray-400" />
              </div>
              <p className="text-xl font-bold text-gray-500 mb-2">No active orders</p>
              <p className="text-gray-400">New orders will appear here</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {recentOrders.map(order => {
                const config = statusConfig[order.status];
                const StatusIcon = config.icon;
                
                return (
                  <div 
                    key={order._id} 
                    className="group relative bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-blue-200 transition-all duration-200"
                  >
                    {/* Status Badge - Top Right */}
                    {order.status === 'pending' && (
                      <div className="absolute -top-2 -right-2">
                        <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
                          <Sparkles size={12} />
                          NEW
                        </div>
                      </div>
                    )}

                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className={`bg-gradient-to-br ${config.gradient} text-white w-12 h-12 rounded-xl flex items-center justify-center shadow-md`}>
                            <p className="text-xl font-black">{order.tableNumber}</p>
                          </div>
                          <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 ${config.dot} rounded-full border-2 border-white shadow`}></div>
                        </div>
                        <div>
                          <p className="text-lg font-black text-gray-900">
                            Table {order.tableNumber}
                          </p>
                          <p className="text-sm text-gray-500 font-medium">
                            {new Date(order.createdAt).toLocaleTimeString('en-US', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </p>
                        </div>
                      </div>
                      
                      <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${config.bg}`}>
                        <StatusIcon size={14} className={config.text} />
                        <span className={`text-xs font-bold uppercase ${config.text}`}>
                          {config.label}
                        </span>
                      </div>
                    </div>

                    <div className="mb-3">
                      <p className="text-xs text-gray-600 mb-2 font-semibold">
                        {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {order.items.slice(0, 3).map((item, idx) => (
                          <span key={idx} className="text-xs bg-white border border-gray-200 text-gray-700 px-2.5 py-1 rounded-lg font-medium">
                            {item.quantity}× {item.name}
                          </span>
                        ))}
                        {order.items.length > 3 && (
                          <span className="text-xs bg-gray-100 border border-gray-200 text-gray-700 px-2.5 py-1 rounded-lg font-bold">
                            +{order.items.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                      <span className="text-xs text-gray-500 font-semibold">Total Amount</span>
                      <span className="text-xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        PKR {order.subtotal.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;