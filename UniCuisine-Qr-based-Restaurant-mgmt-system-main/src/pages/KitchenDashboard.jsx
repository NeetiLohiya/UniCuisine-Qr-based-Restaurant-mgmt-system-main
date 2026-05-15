import React, { useEffect, useState } from 'react';
import { 
  ChefHat, 
  Clock, 
  CheckCircle2, 
  RotateCcw, 
  Flame, 
  Utensils, 
  Timer,
  AlertCircle,
  Bell,
  CheckCircle,
  XCircle,
  Archive,
  RefreshCw
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const KitchenDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTables, setActiveTables] = useState([]);

  const fetchData = async () => {
    try {
      // 1. Fetch Orders for the Kanban
      const { data: orderData, error: orderErr } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            quantity,
            menu_items (name, category_id)
          )
        `)
        .in('status', ['new', 'preparing', 'ready'])
        .order('created_at', { ascending: true });

      if (orderErr) throw orderErr;
      setOrders(orderData);

      // 2. Fetch Active Table Sessions for Reset Control
      const { data: sessionData, error: sessErr } = await supabase
        .from('orders')
        .select('table_no, status')
        .in('status', ['new', 'preparing', 'ready', 'served']);
      
      if (sessErr) throw sessErr;
      
      const uniqueTables = [...new Set(sessionData.map(o => o.table_no))].sort((a, b) => a - b);
      setActiveTables(uniqueTables);

    } catch (err) {
      console.error('Kitchen Fetch Error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const sub = supabase.channel('kitchen-realtime')
      .on('postgres_changes', { event: '*', table: 'orders' }, fetchData)
      .on('postgres_changes', { event: '*', table: 'order_items' }, fetchData)
      .subscribe();
    return () => supabase.removeChannel(sub);
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);
    if (error) console.error(error);
  };

  const resetTableSession = async (tableNo) => {
    if (!confirm(`Are you sure you want to reset Table ${tableNo}? This will clear the bill for the next customer.`)) return;
    
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'settled' })
        .eq('table_no', tableNo)
        .in('status', ['new', 'preparing', 'ready', 'served']);

      if (error) throw error;
      fetchData();
    } catch (err) {
      alert('Error resetting table: ' + err.message);
    }
  };

  const columns = [
    { title: 'New Orders', status: 'new', color: 'border-orange-500', icon: Bell },
    { title: 'Preparing', status: 'preparing', color: 'border-blue-500', icon: Flame },
    { title: 'Ready', status: 'ready', color: 'border-green-500', icon: CheckCircle },
  ];

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#FDF2C5]"><div className="w-16 h-16 border-8 border-[#D62828] border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="min-h-screen bg-[#FDF2C5] font-dmsans text-[#2B2D42]">
      
      {/* Bistro Header */}
      <header className="fixed top-0 left-0 w-full z-50">
        <div className="awning-stripes h-20 w-full flex items-center justify-between px-10 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-4 border-[#D62828]">
               <ChefHat className="text-[#D62828]" size={24} />
            </div>
            <h1 className="text-3xl font-playfair font-black text-white drop-shadow-md">Kitchen Command</h1>
          </div>
          <div className="flex items-center gap-6">
             <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/30 text-white text-xs font-black uppercase tracking-widest">
                {orders.length} ACTIVE ORDERS
             </div>
          </div>
        </div>
        <div className="awning-fringe"></div>
      </header>

      <div className="pt-32 p-8 grid grid-cols-1 xl:grid-cols-4 gap-10 max-w-[1900px] mx-auto">
        
        {/* Table Session Reset Control */}
        <div className="xl:col-span-1 space-y-8">
           <div className="bistro-card p-8 bg-white shadow-2xl">
              <div className="flex items-center gap-3 mb-8 border-b-4 border-[#FDF2C5] pb-4">
                 <RefreshCw size={24} className="text-[#D62828]" />
                 <h2 className="text-2xl font-playfair font-black uppercase">Table Manager</h2>
              </div>
              <div className="space-y-4">
                 {activeTables.map(tNo => (
                    <div key={tNo} className="flex items-center justify-between p-5 bg-[#FDF2C5]/30 border-2 border-[#E8B85D]/20 rounded-2xl hover:border-[#D62828] transition-all group">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-[#D62828] text-white rounded-xl flex items-center justify-center font-black">T{tNo}</div>
                          <span className="text-xs font-black uppercase tracking-widest text-[#2B2D42]/60">Occupied</span>
                       </div>
                       <button 
                         onClick={() => resetTableSession(tNo)}
                         className="p-2.5 bg-white text-[#D62828] border-2 border-[#D62828] rounded-xl hover:bg-[#D62828] hover:text-white transition-all shadow-md group-hover:scale-110"
                         title="Reset Table for New Guest"
                       >
                          <Archive size={18} />
                       </button>
                    </div>
                 ))}
                 {activeTables.length === 0 && (
                    <div className="py-10 text-center italic text-[#2B2D42]/30 text-sm">No active tables at the moment.</div>
                 )}
              </div>
           </div>

           <div className="bistro-card p-8 bg-[#2B2D42] text-white">
              <div className="flex items-center gap-3 mb-4">
                 <AlertCircle size={20} className="text-[#D62828]" />
                 <span className="text-xs font-black uppercase tracking-[0.2em]">Kitchen Note</span>
              </div>
              <p className="text-sm opacity-60 leading-relaxed italic">
                 "Resetting a table archives current orders and clears the bill for the next guest. Only do this after the customer has left."
              </p>
           </div>
        </div>

        {/* Kanban Board */}
        <div className="xl:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-8">
          {columns.map((col) => (
            <div key={col.status} className="flex flex-col gap-6">
              <div className={`flex items-center justify-between p-6 bg-white border-b-8 ${col.color} rounded-t-[32px] rounded-b-xl shadow-xl`}>
                <div className="flex items-center gap-4">
                  <col.icon size={24} className="text-[#2B2D42]/60" />
                  <h3 className="text-xl font-playfair font-black uppercase tracking-tight">{col.title}</h3>
                </div>
                <span className="bg-[#2B2D42]/5 px-4 py-1 rounded-full text-xs font-black">{orders.filter(o => o.status === col.status).length}</span>
              </div>

              <div className="space-y-6">
                {orders.filter(o => o.status === col.status).map((order) => (
                  <div key={order.id} className="bistro-card p-6 bg-white group animate-in slide-in-from-bottom-4 duration-500">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                           <span className="text-2xl font-playfair font-black text-[#D62828]">T{order.table_no}</span>
                           <span className="text-[10px] font-black uppercase text-[#2B2D42]/30 tracking-widest">• #{order.id.slice(0, 4).toUpperCase()}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[#2B2D42]/40">
                          <Timer size={14} />
                          <span className="text-[10px] font-bold">{new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                         {col.status === 'new' && (
                           <button onClick={() => updateStatus(order.id, 'preparing')} className="p-3 bg-blue-500 text-white rounded-xl shadow-lg hover:scale-110 transition-transform"><Flame size={20} /></button>
                         )}
                         {col.status === 'preparing' && (
                           <button onClick={() => updateStatus(order.id, 'ready')} className="p-3 bg-green-500 text-white rounded-xl shadow-lg hover:scale-110 transition-transform"><CheckCircle size={20} /></button>
                         )}
                         {col.status === 'ready' && (
                           <button onClick={() => updateStatus(order.id, 'served')} className="p-3 bg-[#2B2D42] text-white rounded-xl shadow-lg hover:scale-110 transition-transform"><CheckCircle2 size={20} /></button>
                         )}
                      </div>
                    </div>

                    <div className="space-y-3 bg-[#FDF2C5]/20 p-4 rounded-2xl border-2 border-[#FDF2C5]">
                      {order.order_items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm">
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 bg-[#D62828] text-white rounded-lg flex items-center justify-center font-black text-xs">{item.quantity}</span>
                            <span className="font-bold text-[#2B2D42]">{item.menu_items?.name}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default KitchenDashboard;
