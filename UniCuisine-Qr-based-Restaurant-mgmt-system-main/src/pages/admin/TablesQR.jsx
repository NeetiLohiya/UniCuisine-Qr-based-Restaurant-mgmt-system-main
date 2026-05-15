import React, { useState, useEffect } from 'react';
import QRCode from "react-qr-code";
import { 
  Plus, 
  QrCode, 
  Users, 
  Download, 
  Printer, 
  X,
  Maximize2,
  Utensils,
  Search,
  Hash
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

const TablesQR = () => {
  const [showQRModal, setShowQRModal] = useState(null);
  const [activeTables, setActiveTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTableId, setNewTableId] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const fetchActiveTables = async () => {
    setLoading(true);
    try {
      // Fetch all orders that haven't been completed or cancelled to find "Occupied" tables
      const { data, error } = await supabase
        .from('orders')
        .select('table_no, status')
        .in('status', ['new', 'preparing', 'ready']);

      if (error) throw error;

      // Also get all unique table numbers ever used to build a comprehensive list
      const { data: allHistory, error: histErr } = await supabase
        .from('orders')
        .select('table_no');
      
      if (histErr) throw histErr;

      const uniqueTableIds = [...new Set((allHistory || []).map(o => o.table_no))].sort((a, b) => a - b);
      
      const tableData = uniqueTableIds.map(id => {
        const isActive = (data || []).some(o => o.table_no === id);
        return {
          id,
          status: isActive ? 'Occupied' : 'Free',
          capacity: id % 3 === 0 ? 2 : 4 // Mock capacity logic but based on real ID
        };
      });

      setActiveTables(tableData);
    } catch (err) {
      console.error('Table fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveTables();
    const sub = supabase.channel('table-monitor')
      .on('postgres_changes', { event: '*', table: 'orders' }, fetchActiveTables)
      .subscribe();
    return () => supabase.removeChannel(sub);
  }, []);

  const getQRValue = (id) => {
    return `${window.location.origin}/menu/${id}`;
  };

  if (loading && activeTables.length === 0) return <div className="h-[60vh] flex items-center justify-center"><div className="w-12 h-12 border-4 border-[#D62828] border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-20">
      
      {/* Header with Table Controls */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8 bg-white border-4 border-[#E8B85D] p-10 rounded-[40px] shadow-xl">
        <div className="flex items-center gap-6">
           <div className="w-20 h-20 bg-[#D62828] rounded-3xl flex items-center justify-center shadow-2xl border-4 border-white rotate-3">
              <QrCode size={40} className="text-white" />
           </div>
           <div>
              <h3 className="text-4xl font-playfair font-black text-[#2B2D42]">Active <span className="text-[#D62828]">Fleet</span></h3>
              <p className="text-sm text-[#2B2D42]/40 font-black uppercase tracking-widest mt-2 italic">Monitoring {activeTables.length} registered tables</p>
           </div>
        </div>
        <div className="flex gap-4 w-full lg:w-auto">
           <button 
             onClick={() => setShowAddModal(true)}
             className="flex-1 lg:flex-none btn-bistro px-10 py-5 flex items-center justify-center gap-4 text-lg shadow-xl"
           >
             <Plus size={28} />
             Add Table
           </button>
        </div>
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
        {activeTables.map(table => (
          <div key={table.id} className="bistro-card p-10 bg-white group hover:border-[#D62828] transition-all flex flex-col">
            <div className="flex justify-between items-start mb-10">
              <div className="w-16 h-16 bg-[#FDF2C5] border-4 border-[#E8B85D] rounded-2xl flex items-center justify-center font-playfair font-black text-3xl text-[#D62828] shadow-inner rotate-3 group-hover:rotate-0 transition-transform">
                {table.id}
              </div>
              <div className="flex items-center gap-2 bg-[#2B2D42]/5 px-4 py-2 rounded-xl border-2 border-[#E8B85D]/20">
                <Users size={18} className="text-[#2B2D42]/40" />
                <span className="text-sm font-black text-[#2B2D42]">{table.capacity} Seater</span>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-3">
                 <div className={`w-3 h-3 rounded-full ${table.status === 'Free' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]'}`}></div>
                 <span className="text-xs font-black uppercase tracking-widest text-[#2B2D42]/40">{table.status}</span>
              </div>
              
              <button 
                onClick={() => setShowQRModal(table)}
                className="w-full btn-outline-bistro py-5 flex items-center justify-center gap-3 text-sm shadow-md"
              >
                <QrCode size={20} />
                Get Table QR
              </button>
            </div>
          </div>
        ))}
        {activeTables.length === 0 && (
           <div className="col-span-full py-40 text-center bistro-card bg-white italic text-[#2B2D42]/30 font-bold border-dashed border-8">
              No tables found. Click "Add Table" to generate your first identifier.
           </div>
        )}
      </div>

      {/* Add Table Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-[#2B2D42]/80 backdrop-blur-md" onClick={() => setShowAddModal(false)}></div>
          <div className="relative bg-white w-full max-w-xl rounded-[60px] border-[12px] border-[#D62828] p-16 shadow-2xl animate-in zoom-in duration-500">
             <div className="flex justify-between items-center mb-12">
                <h2 className="text-4xl font-playfair font-black text-[#2B2D42]">New Identifier</h2>
                <button onClick={() => setShowAddModal(false)} className="p-4 bg-[#FDF2C5] text-[#D62828] rounded-2xl"><X size={32} /></button>
             </div>
             <div className="space-y-8">
                <div className="relative">
                   <Hash className="absolute left-6 top-1/2 -translate-y-1/2 text-[#2B2D42]/40" size={32} />
                   <input 
                     type="number" 
                     placeholder="Table Number (e.g. 15)" 
                     value={newTableId}
                     onChange={e => setNewTableId(e.target.value)}
                     className="input-bistro w-full py-8 pl-20 pr-8 text-2xl border-4" 
                   />
                </div>
                <button 
                  onClick={() => {
                    if (!newTableId) return;
                    // For now, since we don't have a tables table, we just "activate" it by setting state
                    // in a real app this would insert into a 'tables' table.
                    const id = parseInt(newTableId);
                    if (!activeTables.find(t => t.id === id)) {
                       setActiveTables(prev => [...prev, { id, status: 'Free', capacity: 4 }].sort((a,b) => a.id - b.id));
                    }
                    setNewTableId('');
                    setShowAddModal(false);
                  }}
                  className="w-full btn-bistro py-8 text-3xl shadow-xl"
                >
                  Create Identity
                </button>
             </div>
          </div>
        </div>
      )}

      {/* QR Modal */}
      {showQRModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-[#2B2D42]/90 backdrop-blur-md" onClick={() => setShowQRModal(null)}></div>
          <div className="relative bg-white w-full max-w-xl rounded-[60px] border-[12px] border-[#D62828] p-16 shadow-2xl animate-in zoom-in duration-500 text-center">
            <button onClick={() => setShowQRModal(null)} className="absolute top-10 right-10 p-4 bg-[#FDF2C5] text-[#D62828] rounded-2xl hover:bg-[#D62828] hover:text-white transition-all"><X size={32} /></button>
            
            <div className="w-20 h-20 bg-[#D62828] text-white rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl rotate-12">
               <Utensils size={40} />
            </div>
            
            <h2 className="text-4xl font-playfair font-black text-[#2B2D42] mb-4">Table {showQRModal.id}</h2>
            <p className="text-[#2B2D42]/40 font-bold uppercase tracking-widest text-xs mb-12 italic">Dining Session Gateway</p>
            
            <div className="w-72 h-72 mx-auto bg-white p-8 rounded-[40px] border-8 border-[#FDF2C5] shadow-2xl flex items-center justify-center mb-12">
              <QRCode 
                value={getQRValue(showQRModal.id)}
                size={220}
                style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                viewBox={`0 0 256 256`}
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <button className="btn-outline-bistro py-5 flex items-center justify-center gap-3 text-sm bg-[#FDF2C5]">
                <Download size={20} />
                Save PNG
              </button>
              <button className="btn-bistro py-5 flex items-center justify-center gap-3 text-sm shadow-xl">
                <Printer size={20} />
                Print Kit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TablesQR;
