import { Outlet, NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Table2, 
  Receipt, 
  UtensilsCrossed, 
  TrendingUp,
  Menu as MenuIcon,
  X,
  ChevronRight
} from 'lucide-react';
import { useState } from 'react';

function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard, color: 'from-blue-500 to-indigo-500' },
    { name: 'Orders', href: '/orders', icon: ShoppingBag, color: 'from-purple-500 to-pink-500' },
    { name: 'Tables', href: '/tables', icon: Table2, color: 'from-green-500 to-emerald-500' },
    { name: 'Billing', href: '/billing', icon: Receipt, color: 'from-orange-500 to-red-500' },
    { name: 'Menu', href: '/menu', icon: UtensilsCrossed, color: 'from-yellow-500 to-amber-500' },
    { name: 'Analytics', href: '/analytics', icon: TrendingUp, color: 'from-cyan-500 to-blue-500' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* MOBILE HEADER - BOLD */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b-4 border-blue-600 shadow-lg">
        <div className="flex items-center justify-between p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl">
              <UtensilsCrossed size={32} className="text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-3xl font-black text-gray-900">RestaurantOS</h1>
              <p className="text-sm text-blue-600 font-bold">Admin Dashboard</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-4 bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-2xl hover:shadow-xl transition-all transform hover:scale-105"
          >
            {sidebarOpen ? <X size={32} /> : <MenuIcon size={32} />}
          </button>
        </div>
      </div>

      {/* SIDEBAR - BOLD */}
      <aside className={`
        fixed top-0 left-0 h-full w-80 bg-white border-r-4 border-blue-600 shadow-2xl z-40 
        transform transition-all duration-300 ease-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
      `}>
        {/* LOGO - BIGGER */}
        <div className="p-8 border-b-4 border-gray-200">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl">
              <UtensilsCrossed size={36} className="text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-3xl font-black text-gray-900">RestaurantOS</h1>
              <p className="text-sm text-blue-600 font-bold">Management</p>
            </div>
          </div>
        </div>

        {/* NAVIGATION - BOLD BUTTONS */}
        <nav className="p-6 space-y-3">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `group flex items-center gap-4 px-6 py-5 rounded-2xl text-xl font-black transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r ' + item.color + ' text-white shadow-xl scale-[1.02]'
                    : 'text-gray-700 hover:bg-gray-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className={`p-3 rounded-xl ${isActive ? 'bg-white/20' : 'bg-gray-100 group-hover:bg-gray-200'} transition-colors`}>
                    <item.icon size={28} strokeWidth={2.5} />
                  </div>
                  <span className="flex-1">{item.name}</span>
                  {isActive && (
                    <ChevronRight size={24} strokeWidth={3} />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* OVERLAY */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-30 transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MAIN CONTENT */}
      <main className="lg:ml-80 min-h-screen pt-24 lg:pt-0">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;