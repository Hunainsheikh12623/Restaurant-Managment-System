import { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, ShoppingBag, Calendar, ArrowUpRight, ArrowDownRight, Award, Users, Clock } from 'lucide-react';
import { revenueAPI, orderAPI } from '../services/api';

function Analytics() {
  const [stats, setStats] = useState({
    todayRevenue: 0,
    weekRevenue: 0,
    monthRevenue: 0,
    totalOrders: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const today = new Date().toISOString().slice(0, 10);
      const year = new Date().getFullYear();
      const month = new Date().getMonth() + 1;

      const [dailyRes, monthlyRes, ordersRes] = await Promise.all([
        revenueAPI.getDaily(today).catch(() => ({ data: { totalRevenue: 0 } })),
        revenueAPI.getMonthly(year, month).catch(() => ({ data: { totalRevenue: 0 } })),
        orderAPI.getAll()
      ]);

      setStats({
        todayRevenue: dailyRes.data.totalRevenue || 0,
        weekRevenue: dailyRes.data.totalRevenue * 7 || 0,
        monthRevenue: monthlyRes.data.totalRevenue || 0,
        totalOrders: ordersRes.data.length
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="relative mb-8">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200 mx-auto"></div>
            <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-blue-600 absolute top-0 left-1/2 -translate-x-1/2"></div>
          </div>
          <p className="text-xl font-bold text-gray-700">Loading Analytics...</p>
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
            Analytics
          </h1>
          <p className="text-xl text-gray-600 font-medium">View insights and performance metrics</p>
        </div>

        {/* REVENUE CARDS - REDESIGNED */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          
          {/* Today */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                <DollarSign size={24} className="text-white" strokeWidth={2.5} />
              </div>
              <div className="flex items-center gap-1 bg-green-50 text-green-600 px-2.5 py-1 rounded-lg">
                <ArrowUpRight size={14} />
                <span className="text-sm font-bold">12%</span>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-500 mb-1">Today's Revenue</p>
            <p className="text-3xl font-black text-gray-900">PKR {stats.todayRevenue.toLocaleString()}</p>
          </div>

          {/* Week */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg">
                <Calendar size={24} className="text-white" strokeWidth={2.5} />
              </div>
              <div className="flex items-center gap-1 bg-green-50 text-green-600 px-2.5 py-1 rounded-lg">
                <ArrowUpRight size={14} />
                <span className="text-sm font-bold">8%</span>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-500 mb-1">This Week</p>
            <p className="text-3xl font-black text-gray-900">PKR {stats.weekRevenue.toLocaleString()}</p>
          </div>

          {/* Month */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg">
                <TrendingUp size={24} className="text-white" strokeWidth={2.5} />
              </div>
              <div className="flex items-center gap-1 bg-green-50 text-green-600 px-2.5 py-1 rounded-lg">
                <ArrowUpRight size={14} />
                <span className="text-sm font-bold">15%</span>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-500 mb-1">This Month</p>
            <p className="text-3xl font-black text-gray-900">PKR {stats.monthRevenue.toLocaleString()}</p>
          </div>

          {/* Orders */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl shadow-lg">
                <ShoppingBag size={24} className="text-white" strokeWidth={2.5} />
              </div>
              <div className="flex items-center gap-1 bg-red-50 text-red-600 px-2.5 py-1 rounded-lg">
                <ArrowDownRight size={14} />
                <span className="text-sm font-bold">3%</span>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-500 mb-1">Total Orders</p>
            <p className="text-3xl font-black text-gray-900">{stats.totalOrders}</p>
          </div>
        </div>

        {/* INSIGHTS GRID - REDESIGNED */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          
          {/* Sales Overview */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <h2 className="text-2xl font-black text-gray-900 mb-6">Sales Overview</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-blue-50 rounded-xl border border-blue-100">
                <span className="text-base font-bold text-gray-700">Average Order Value</span>
                <span className="text-2xl font-black text-blue-600">
                  PKR {stats.totalOrders > 0 ? Math.round(stats.todayRevenue / stats.totalOrders) : 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-4 bg-green-50 rounded-xl border border-green-100">
                <span className="text-base font-bold text-gray-700">Daily Average</span>
                <span className="text-2xl font-black text-green-600">
                  PKR {Math.round(stats.monthRevenue / 30).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center p-4 bg-purple-50 rounded-xl border border-purple-100">
                <span className="text-base font-bold text-gray-700">Growth Rate</span>
                <span className="text-2xl font-black text-purple-600">+15.2%</span>
              </div>
            </div>
          </div>

          {/* Top Performers */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <h2 className="text-2xl font-black text-gray-900 mb-6">Top Performers</h2>
            <div className="space-y-3">
              {[
                { name: 'Margherita Pizza', orders: 45, revenue: 22500 },
                { name: 'Chicken Burger', orders: 38, revenue: 15200 },
                { name: 'Caesar Salad', orders: 32, revenue: 12800 },
                { name: 'Pasta Carbonara', orders: 28, revenue: 14000 }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-lg flex items-center justify-center font-black shadow-md">
                      {idx + 1}
                    </div>
                    <div>
                      <p className="text-base font-black text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-600 font-semibold">{item.orders} orders</p>
                    </div>
                  </div>
                  <p className="text-xl font-black text-blue-600">PKR {item.revenue.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* PERFORMANCE METRICS - REDESIGNED */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <h2 className="text-2xl font-black text-gray-900 mb-6">Performance Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Users size={28} className="text-white" />
              </div>
              <p className="text-sm font-bold text-gray-600 mb-2">Customer Satisfaction</p>
              <p className="text-4xl font-black text-blue-600 mb-1">4.8</p>
              <p className="text-xs text-gray-500 font-semibold">out of 5.0</p>
            </div>

            <div className="text-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-100">
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Clock size={28} className="text-white" />
              </div>
              <p className="text-sm font-bold text-gray-600 mb-2">Average Prep Time</p>
              <p className="text-4xl font-black text-green-600 mb-1">18</p>
              <p className="text-xs text-gray-500 font-semibold">minutes</p>
            </div>

            <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-100">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Award size={28} className="text-white" />
              </div>
              <p className="text-sm font-bold text-gray-600 mb-2">Table Turnover</p>
              <p className="text-4xl font-black text-purple-600 mb-1">3.2</p>
              <p className="text-xs text-gray-500 font-semibold">times per day</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;