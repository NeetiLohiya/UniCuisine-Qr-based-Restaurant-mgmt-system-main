import { useEffect, useState } from 'react';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Eye, 
  CheckCircle2, 
  Clock,
  ArrowUpDown
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

const Orders = () => {
  const [activeTab, setActiveTab] = useState('Active');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const tabs = ['All', 'Active', 'Completed', 'Cancelled'];

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from('orders')
          .select(`
            id, table_no, status, created_at,
            order_items (
              quantity,
              menu_items (name, price)
            )
          `)
          .order('created_at', { ascending: false });

        if (activeTab === 'Active') {
          query = query.in('status', ['new', 'preparing', 'ready']);
        } else if (activeTab === 'Completed') {
          query = query.eq('status', 'served');
        }

        const { data, error } = await query;
        if (error) throw error;

        const formatted = (data || []).map(o => {
          const itemsArr = o.order_items || [];
          const total = itemsArr.reduce((acc, item) => acc + (item.menu_items?.price || 0) * item.quantity, 0);
          return {
            id: o.id.slice(0, 8).toUpperCase(),
            table: o.table_no < 10 ? `0${o.table_no}` : String(o.table_no),
            items: itemsArr.map(oi => oi.menu_items?.name).join(', '),
            total: `₹${total}`,
            status: o.status,
            time: new Date(o.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
        });

        setOrders(formatted);
      } catch (err) {
        console.error('Orders fetch error:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [activeTab]);

  const getStatusStyle = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'preparing': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'ready': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'served': return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
      default: return 'bg-gray-500/5 text-gray-500 border-gray-500/5';
    }
  };

  if (loading) return <div className="h-[60vh] flex items-center justify-center"><div className="w-12 h-12 border-4 border-[#D62828] border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="flex flex-col gap-8 h-full animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row items-center justify-between bg-white border-4 border-[#E8B85D] p-6 rounded-[32px] gap-6 shadow-xl">
        <div className="flex gap-2 p-2 bg-[#FDF2C5] rounded-2xl border-2 border-[#E8B85D]">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 rounded-xl text-xs font-black transition-all ${
                activeTab === tab 
                ? 'bg-[#D62828] text-white shadow-lg' 
                : 'text-[#2B2D42]/40 hover:text-[#2B2D42]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#2B2D42]/40" />
            <input 
              type="text" 
              placeholder="Search table or order ID..."
              className="bg-[#FDF2C5] border-2 border-[#E8B85D] rounded-2xl py-3 pl-12 pr-4 text-sm focus:border-[#D62828] outline-none w-64 font-bold"
            />
          </div>
          <button className="p-3 bg-white border-2 border-[#E8B85D] rounded-xl text-[#2B2D42]/40 hover:text-[#D62828] transition-colors">
            <Filter size={20} />
          </button>
        </div>
      </div>

      <div className="flex-1 bg-white border-4 border-[#E8B85D] rounded-[40px] overflow-hidden flex flex-col shadow-2xl">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left">
            <thead className="bg-[#FDF2C5] text-[10px] uppercase font-black text-[#2B2D42]/40 tracking-widest border-b-4 border-[#E8B85D]">
              <tr>
                <th className="px-10 py-6">Order ID</th>
                <th className="px-10 py-6 text-center">Table</th>
                <th className="px-10 py-6">Items Ordered</th>
                <th className="px-10 py-6 text-right">Amount</th>
                <th className="px-10 py-6 text-center">Status</th>
                <th className="px-10 py-6 text-right">Order Time</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-[#E8B85D]/20">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#FDF2C5]/30 transition-colors group">
                  <td className="px-10 py-8 font-black text-sm tracking-tighter">#{order.id}</td>
                  <td className="px-10 py-8 text-center">
                    <span className="text-2xl font-playfair font-black text-[#D62828]">T{order.table}</span>
                  </td>
                  <td className="px-10 py-8">
                    <div className="text-sm font-bold text-[#2B2D42]/70 max-w-[250px] truncate">{order.items || 'Manual Order'}</div>
                  </td>
                  <td className="px-10 py-8 text-right font-black text-[#D62828] text-xl">{order.total}</td>
                  <td className="px-10 py-8 text-center">
                    <span className={`text-[10px] font-black uppercase px-3 py-1.5 rounded-lg border-2 ${getStatusStyle(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-10 py-8 text-right text-xs text-[#2B2D42]/40 font-black">{order.time}</td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-10 py-24 text-center text-[#2B2D42]/30 italic font-bold">No orders found in this category.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Orders;
