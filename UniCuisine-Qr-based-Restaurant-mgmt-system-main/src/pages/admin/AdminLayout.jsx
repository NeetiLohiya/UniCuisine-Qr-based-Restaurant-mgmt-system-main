import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  UtensilsCrossed, 
  QrCode, 
  ShoppingBag, 
  LogOut,
  Bell
} from 'lucide-react';

const AdminLayout = () => {
  const navigate = useNavigate();

  const navItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Bistro Overview' },
    { path: '/admin/menu', icon: UtensilsCrossed, label: 'Menu Control' },
    { path: '/admin/tables', icon: QrCode, label: 'Table Mapping' },
    { path: '/admin/orders', icon: ShoppingBag, label: 'Order History' },
  ];

  return (
    <div className="min-h-screen bg-[#FDF2C5] text-[#2B2D42] font-dmsans flex overflow-hidden">
      
      {/* Sidebar */}
      <aside className="w-80 bg-[#2B2D42] flex flex-col z-50 shadow-2xl relative flex-shrink-0">
        <div className="absolute right-0 top-0 h-full w-2 bg-[#D62828]/20"></div>

        <div className="p-10 border-b-2 border-white/10 flex items-center gap-4">
          <div className="w-14 h-14 bg-[#D62828] rounded-2xl flex items-center justify-center border-4 border-white shadow-xl">
            <UtensilsCrossed className="text-white" size={32} />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-playfair font-black text-white leading-none">Uni<span className="text-[#D62828]">Cuisine</span></h1>
            <p className="text-[10px] text-white/40 uppercase font-black tracking-widest mt-2">Bistro Admin</p>
          </div>
        </div>

        <nav className="flex-1 px-6 space-y-4 mt-10">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin'}
              className={({ isActive }) => `
                flex items-center gap-5 px-8 py-5 rounded-2xl transition-all group relative overflow-hidden
                ${isActive 
                  ? 'bg-[#D62828] text-white shadow-xl scale-105' 
                  : 'text-white/40 hover:bg-white/5 hover:text-white border-2 border-transparent hover:border-white/5'}
              `}
            >
              {({ isActive }) => (
                <>
                  <item.icon size={24} />
                  <span className="font-black text-sm tracking-tight uppercase">{item.label}</span>
                  {isActive && <div className="absolute left-0 top-0 h-full w-2 bg-white"></div>}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-10 space-y-6">
          <div className="bg-white/5 rounded-3xl p-6 border-2 border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <Bell size={18} className="text-[#D62828]" />
              <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Network</span>
            </div>
            <p className="text-sm font-black text-green-500">Live Sync Active</p>
          </div>
          <button 
            onClick={() => navigate('/')}
            className="w-full flex items-center justify-center gap-4 px-8 py-5 rounded-2xl bg-[#D62828] text-white hover:bg-red-700 transition-all font-black text-sm shadow-xl active:scale-95"
          >
            <LogOut size={24} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar relative p-16 bg-[#FDF2C5]">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
