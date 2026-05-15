import { useEffect, useState } from 'react';
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  Clock,
  ArrowUpRight,
  Utensils
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

const Overview = () => {
  const [stats, setStats] = useState([
    { label: "Bistro Revenue", value: "₹0", icon: TrendingUp },
    { label: "Daily Plates", value: "0", icon: ShoppingBag },
    { label: "Guest Average", value: "₹0", icon: Users },
    { label: "Open Orders", value: "0", icon: Clock },
  ]);

  const [recentOrders, setRecentOrders] = useState([]);
  const [weeklyRevenue, setWeeklyRevenue] = useState([0, 0, 0, 0, 0, 0, 0]);
  const [totalWeeklyRevenue, setTotalWeeklyRevenue] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverviewData = async () => {
      setLoading(true);
      try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Fetch Today's Orders
        const { data: todayOrders, error: todayErr } = await supabase
          .from('orders')
          .select(`id, table_no, status, created_at, order_items (quantity, menu_items (price, name))`)
          .gte('created_at', today.toISOString())
          .order('created_at', { ascending: false });

        if (todayErr) throw todayErr;

        // Calculate Today's Stats
        let dailyRevenue = 0;
        let pending = 0;
        const formattedOrders = (todayOrders || []).slice(0, 5).map(o => {
          const itemsArr = o.order_items || [];
          const total = itemsArr.reduce((acc, item) => acc + (item.menu_items?.price || 0) * item.quantity, 0);
          dailyRevenue += total;
          if (o.status !== 'served' && o.status !== 'cancelled') pending++;
          return {
            id: o.id.slice(0, 8).toUpperCase(),
            table: o.table_no,
            items: itemsArr.map(oi => oi.menu_items?.name).join(', '),
            total: `₹${total}`,
            status: o.status
          };
        });

        // Fetch Weekly Data for Chart
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        weekAgo.setHours(0, 0, 0, 0);

        const { data: weeklyOrders, error: weekErr } = await supabase
          .from('orders')
          .select(`created_at, order_items (quantity, menu_items (price))`)
          .gte('created_at', weekAgo.toISOString());

        if (weekErr) throw weekErr;

        const dailyBuckets = [0, 0, 0, 0, 0, 0, 0];
        let weekTotal = 0;
        
        (weeklyOrders || []).forEach(o => {
          const orderDate = new Date(o.created_at);
          const dayIndex = orderDate.getDay(); // 0 (Sun) to 6 (Sat)
          const orderTotal = (o.order_items || []).reduce((acc, item) => acc + (item.menu_items?.price || 0) * item.quantity, 0);
          dailyBuckets[dayIndex] += orderTotal;
          weekTotal += orderTotal;
        });

        // Rotate buckets so today is the last bar (simplification)
        const currentDay = new Date().getDay();
        const sortedBuckets = [];
        for (let i = 6; i >= 0; i--) {
          const idx = (currentDay - i + 7) % 7;
          sortedBuckets.push(dailyBuckets[idx]);
        }

        setWeeklyRevenue(sortedBuckets);
        setTotalWeeklyRevenue(weekTotal);
        setRecentOrders(formattedOrders);
        
        const avgValue = todayOrders?.length > 0 ? Math.round(dailyRevenue / todayOrders.length) : 0;
        setStats([
          { label: "Bistro Revenue", value: `₹${dailyRevenue.toLocaleString()}`, icon: TrendingUp },
          { label: "Daily Plates", value: String(todayOrders?.length || 0), icon: ShoppingBag },
          { label: "Guest Average", value: `₹${avgValue}`, icon: Users },
          { label: "Open Orders", value: String(pending), icon: Clock },
        ]);

      } catch (err) { 
        console.error('Overview Fetch Error:', err.message); 
      } finally { 
        setLoading(false); 
      }
    };
    fetchOverviewData();
  }, []);

  const maxDaily = Math.max(...weeklyRevenue, 1);

  if (loading) return (
    <div className="h-[60vh] flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-[#D62828] border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="space-y-16 animate-in fade-in duration-500 pb-20">
      
      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {stats.map((stat, idx) => (
          <div key={idx} className="bistro-card p-10 group relative overflow-hidden bg-white">
            <div className="absolute top-0 right-0 p-4 opacity-5">
                <stat.icon size={80} />
            </div>
            <div className="flex justify-between items-start mb-8">
              <div className="w-14 h-14 bg-[#D62828] text-white flex items-center justify-center rounded-2xl shadow-lg border-4 border-white">
                <stat.icon size={28} />
              </div>
              <div className="text-green-600 font-black text-[10px] uppercase tracking-widest flex items-center gap-1 bg-green-50 px-3 py-1 rounded-full border-2 border-green-100">
                <ArrowUpRight size={14} /> LIVE
              </div>
            </div>
            <p className="text-[#2B2D42]/40 text-xs font-black uppercase tracking-[0.2em] mb-2">{stat.label}</p>
            <h3 className="text-4xl font-playfair font-black text-[#2B2D42]">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bistro-card overflow-hidden bg-white">
          <div className="p-10 border-b-2 border-[#E8B85D] flex items-center justify-between bg-[#F7DC6F]/10">
            <h3 className="text-2xl font-playfair font-black uppercase">Live Order Stream</h3>
            <div className="flex items-center gap-3">
               <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
               <span className="text-[10px] font-black uppercase tracking-widest text-[#2B2D42]/60">Real-time Data</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#E8E4D9]/20 text-[10px] uppercase font-black text-[#2B2D42]/40 tracking-widest">
                  <th className="px-10 py-6">ID</th>
                  <th className="px-10 py-6">Table</th>
                  <th className="px-10 py-6">Items</th>
                  <th className="px-10 py-6 text-right">Value</th>
                  <th className="px-10 py-6 text-center">Phase</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-[#E8E4D9]/30">
                {recentOrders.map((order, idx) => (
                  <tr key={idx} className="hover:bg-[#FDF2C5]/30 transition-colors group">
                    <td className="px-10 py-8 font-black text-xs tracking-tighter">#{order.id}</td>
                    <td className="px-10 py-8">
                       <span className="text-xl font-playfair font-black text-[#D62828]">T{order.table}</span>
                    </td>
                    <td className="px-10 py-8">
                      <div className="text-xs italic text-[#2B2D42]/60 truncate max-w-[200px]">{order.items || 'No items listed'}</div>
                    </td>
                    <td className="px-10 py-8 font-black text-xl text-[#D62828] font-playfair text-right">{order.total}</td>
                    <td className="px-10 py-8 text-center">
                      <span className={`text-[10px] font-black uppercase px-3 py-1.5 rounded-lg border-2 ${
                        order.status === 'preparing' ? 'border-orange-500/20 text-orange-600 bg-orange-50' :
                        order.status === 'ready' ? 'border-green-500/20 text-green-600 bg-green-50' :
                        'border-[#E8B85D] text-[#2B2D42]/40 bg-white'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {recentOrders.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-10 py-24 text-center text-[#2B2D42]/30 italic font-bold">No orders recorded for today yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dynamic Weekly Snapshot */}
        <div className="bistro-card p-10 flex flex-col h-[600px] bg-white">
          <h3 className="text-2xl font-playfair font-black uppercase mb-12">Performance <br/><span className="text-[#D62828]">Weekly Graph</span></h3>
          <div className="flex-1 flex items-end gap-3 px-4 mb-10">
            {weeklyRevenue.map((val, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-6 group">
                <div 
                  className={`w-full rounded-2xl transition-all duration-1000 shadow-lg relative ${
                    i === 6 ? 'bg-[#D62828] border-4 border-white' : 'bg-[#F7DC6F]/20 border-2 border-[#E8B85D]'
                  }`}
                  style={{ height: `${(val / maxDaily) * 80 + 5}%` }}
                >
                   <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[#2B2D42] text-white text-[8px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      ₹{val.toLocaleString()}
                   </div>
                </div>
                <span className="text-[10px] text-[#2B2D42]/40 font-black">
                   {['SUN','MON','TUE','WED','THU','FRI','SAT'][(new Date().getDay() - (6 - i) + 7) % 7]}
                </span>
              </div>
            ))}
          </div>
          <div className="pt-10 border-t-4 border-[#E8E4D9]/50 flex justify-between items-center">
             <div>
                <p className="text-4xl font-playfair font-black text-[#D62828]">₹{(totalWeeklyRevenue/1000).toFixed(1)}k</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-[#2B2D42]/40 mt-1">7-Day Volume</p>
             </div>
             <div className="w-12 h-12 bg-[#FDF2C5] rounded-xl flex items-center justify-center border-2 border-[#E8B85D]">
                <TrendingUp size={24} className="text-[#D62828]" />
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;
