import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  ChevronRight,
  Plus,
  Minus,
  Clock,
  X,
  ChefHat,
  Flame,
  Leaf,
  Utensils
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const Menu = () => {
  const { tableId } = useParams();
  const navigate = useNavigate();

  const [menuData, setMenuData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [cart, setCart] = useState({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const categoryRefs = useRef({});

  useEffect(() => {
    const loadMenu = async () => {
      try {
        const { data, error } = await supabase
          .from('menu_items')
          .select(`id, name, description, price, is_veg, is_spicy, is_best, prep_time, available, image_url, categories (name, color)`)
          .eq('available', true);
        if (error) throw error;
        
        const grouped = {};
        data.forEach(item => {
          const cat = item.categories?.name || 'Other';
          if (!grouped[cat]) grouped[cat] = [];
          grouped[cat].push({
            id: item.id,
            name: item.name,
            price: item.price,
            isVeg: item.is_veg,
            isSpicy: item.is_spicy,
            isBest: item.is_best,
            imageUrl: item.image_url,
            description: item.description,
            prepTime: `${item.prep_time || '15'} min`
          });
        });
        setMenuData(Object.entries(grouped).map(([category, items]) => ({ category, items })));
      } catch (err) { console.error(err); } finally { setLoading(false); }
    };
    loadMenu();
  }, []);

  const addToCart = item => setCart(prev => ({ ...prev, [item.id]: { ...item, qty: (prev[item.id]?.qty || 0) + 1 } }));
  const removeFromCart = item => setCart(prev => {
    const next = { ...prev };
    if (next[item.id].qty > 1) next[item.id] = { ...next[item.id], qty: next[item.id].qty - 1 };
    else delete next[item.id];
    return next;
  });

  const cartItems = Object.values(cart);
  const cartCount = cartItems.reduce((a, i) => a + i.qty, 0);
  const subtotal  = cartItems.reduce((a, i) => a + i.price * i.qty, 0);
  const total     = subtotal + Math.round(subtotal * 0.05);

  const scrollToCategory = cat => categoryRefs.current[cat]?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const handlePlaceOrder = async () => {
    try {
      // 1. Check if there's an active order for this table already
      const { data: existingOrder } = await supabase
        .from('orders')
        .select('id')
        .eq('table_no', Number(tableId))
        .in('status', ['new', 'preparing', 'ready', 'served'])
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      let orderId;
      if (existingOrder) {
        orderId = existingOrder.id;
      } else {
        // Create new order if none active
        const { data: orderRow, error: orderErr } = await supabase
          .from('orders')
          .insert({ table_no: Number(tableId), status: 'new' })
          .select()
          .single();
        if (orderErr) throw orderErr;
        orderId = orderRow.id;
      }

      // 2. Add items to order_items
      const orderItems = cartItems.map(item => ({ 
        order_id: orderId, 
        menu_item_id: item.id, 
        quantity: item.qty 
      }));
      
      const { error: itemsErr } = await supabase.from('order_items').insert(orderItems);
      if (itemsErr) throw itemsErr;

      setShowSuccess(true);
      setCart({});
      setTimeout(() => navigate(`/track/${orderId}`), 2000);
    } catch (err) { 
      console.error('Order placement failed:', err);
    }
  };

  const filteredMenu = menuData.map(cat => ({
    ...cat,
    items: cat.items.filter(item => {
      const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchFilter = activeFilter === 'All' || (activeFilter === 'Veg 🟢' && item.isVeg) || (activeFilter === 'Non-Veg 🔴' && !item.isVeg);
      return matchSearch && matchFilter;
    })
  })).filter(cat => cat.items.length > 0);

  return (
    <div className="min-h-screen pb-32 bg-[#FDF2C5]">
      
      {/* Fixed Header Layout */}
      <header className="sticky top-0 z-50">
        <div className="awning-stripes h-24 w-full flex items-center justify-between px-6 md:px-10 shadow-md">
          <div className="flex items-center gap-4 bg-white/10 p-2 rounded-2xl backdrop-blur-sm">
             <div className="bg-white p-2.5 rounded-full border-2 border-[#D62828] shadow-sm flex-shrink-0">
                <ChefHat size={24} className="text-[#D62828]" />
             </div>
             <div className="text-white">
                <h1 className="font-playfair font-black text-2xl leading-none drop-shadow-md">Bistro Menu</h1>
                <p className="text-[11px] font-black uppercase tracking-[0.2em] opacity-90">Table {tableId}</p>
             </div>
          </div>
          <div className="relative group cursor-pointer" onClick={() => setIsCartOpen(true)}>
            <div className="bg-white p-3.5 rounded-full border-2 border-[#D62828] shadow-xl relative hover:scale-110 transition-transform">
              <ShoppingCart size={24} className="text-[#D62828]" />
              {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-[#D62828] text-white text-[10px] font-black w-7 h-7 flex items-center justify-center rounded-full border-2 border-white shadow-md">{cartCount}</span>}
            </div>
          </div>
        </div>
        <div className="awning-fringe opacity-90"></div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 pt-16 space-y-12">
        
        {/* Search & Filters */}
        <div className="space-y-6">
          <div className="relative group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-[#D62828] group-focus-within:scale-110 transition-transform" size={24} />
            <input 
              type="text" 
              placeholder="What can we prepare for you?" 
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)} 
              className="input-bistro w-full py-6 pl-16 pr-6 text-xl shadow-md placeholder:text-[#2B2D42]/30" 
            />
          </div>
          <div className="flex gap-4 overflow-x-auto no-scrollbar py-2">
            {['All', 'Veg 🟢', 'Non-Veg 🔴', 'Bestsellers'].map(f => (
              <button 
                key={f} onClick={() => setActiveFilter(f)} 
                className={`px-10 py-4 rounded-2xl text-xs font-black uppercase tracking-widest whitespace-nowrap border-2 transition-all shadow-sm ${
                  activeFilter === f ? 'bg-[#D62828] border-[#D62828] text-white shadow-lg' : 'bg-white border-[#E8E4D9] text-[#2B2D42] hover:border-[#D62828]/30'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Category Nav */}
        <div className="sticky top-[100px] z-40 bg-[#FFFDF5]/90 backdrop-blur-md border-b-4 border-[#E8E4D9] flex gap-12 overflow-x-auto no-scrollbar py-6">
          {menuData.map(cat => (
            <button 
              key={cat.category} onClick={() => scrollToCategory(cat.category)} 
              className="text-xs font-black uppercase tracking-widest text-[#2B2D42]/40 hover:text-[#D62828] transition-all whitespace-nowrap relative group"
            >
              {cat.category}
              <span className="absolute -bottom-6 left-0 w-0 h-1 bg-[#D62828] transition-all group-hover:w-full"></span>
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="space-y-24 pt-10">
          {filteredMenu.map(cat => (
            <section key={cat.category} ref={el => (categoryRefs.current[cat.category] = el)} className="scroll-mt-48">
              <div className="flex items-center gap-8 mb-12">
                <h2 className="text-5xl font-playfair font-black text-[#2B2D42]">{cat.category}</h2>
                <div className="h-1 flex-1 bg-gradient-to-r from-[#D62828]/20 to-transparent rounded-full" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {cat.items.map(item => (
                  <div key={item.id} className="bistro-card flex h-56 sm:h-64 overflow-hidden group">
                    <div className="w-44 sm:w-60 h-full relative overflow-hidden flex-shrink-0">
                      <img src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      <div className="absolute top-5 left-5">
                        <div className="bg-white p-2.5 rounded-xl border-2 border-[#E8E4D9] shadow-md">
                          {item.isVeg ? <Leaf size={16} className="text-green-500" /> : <Flame size={16} className="text-[#D62828]" />}
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 p-8 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start gap-4">
                          <h3 className="font-playfair font-black text-2xl leading-tight">{item.name}</h3>
                          <span className="text-[#D62828] font-black text-xl">₹{item.price}</span>
                        </div>
                        <p className="text-xs text-[#2B2D42]/50 line-clamp-2 italic leading-relaxed">{item.description}</p>
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#2B2D42]/40">
                          <Clock size={14} className="text-[#D62828]" /> {item.prepTime}
                        </div>
                        {cart[item.id] ? (
                          <div className="flex items-center gap-4 bg-[#D62828]/5 p-1.5 rounded-2xl border-2 border-[#D62828]/10 shadow-sm">
                            <button onClick={() => removeFromCart(item)} className="p-2.5 text-[#D62828] hover:bg-white rounded-xl transition-all"><Minus size={18} /></button>
                            <span className="text-xl font-black w-8 text-center text-[#D62828]">{cart[item.id].qty}</span>
                            <button onClick={() => addToCart(item)} className="p-2.5 bg-[#D62828] text-white rounded-xl shadow-md active:scale-90"><Plus size={18} /></button>
                          </div>
                        ) : (
                          <button onClick={() => addToCart(item)} className="btn-bistro p-4 shadow-xl active:scale-90"><Plus size={28} /></button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>

      {/* Cart Bottom Bar */}
      {cartCount > 0 && !isCartOpen && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-[94%] max-w-lg z-50 animate-in slide-in-from-bottom-20 duration-500">
          <button 
            onClick={() => setIsCartOpen(true)} 
            className="bg-[#D62828] w-full p-6 rounded-[32px] flex items-center justify-between shadow-2xl border-4 border-white active:scale-[0.98] transition-all group"
          >
            <div className="flex items-center gap-5 text-white">
              <div className="bg-white p-4 rounded-2xl group-hover:rotate-6 transition-transform shadow-lg"><ShoppingCart size={28} className="text-[#D62828]" /></div>
              <div className="text-left">
                <span className="block font-black text-2xl uppercase tracking-tighter">Order Selection</span>
                <span className="text-[11px] font-black uppercase tracking-widest opacity-80">{cartCount} Items to Cook</span>
              </div>
            </div>
            <div className="flex items-center gap-4 text-white">
              <span className="text-4xl font-playfair font-black drop-shadow-md">₹{total}</span>
              <div className="bg-white/20 p-2 rounded-full"><ChevronRight size={32} /></div>
            </div>
          </button>
        </div>
      )}

      {/* Cart Sheet */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center">
          <div className="absolute inset-0 bg-[#2B2D42]/70 backdrop-blur-md" onClick={() => setIsCartOpen(false)} />
          <div className="relative bg-white w-full max-w-2xl rounded-t-[60px] p-12 border-t-[12px] border-[#D62828] shadow-2xl animate-in slide-in-from-bottom duration-500 overflow-hidden">
             <div className="w-24 h-2.5 bg-[#E8E4D9] mx-auto rounded-full mb-12" />
             <div className="flex items-center justify-between mb-12">
               <h2 className="text-5xl font-playfair font-black text-[#2B2D42]">Bistro <span className="text-[#D62828]">Cart</span></h2>
               <button onClick={() => setIsCartOpen(false)} className="p-4 bg-[#D62828]/5 text-[#D62828] rounded-full hover:bg-[#D62828] hover:text-white transition-all shadow-md"><X size={36} /></button>
             </div>
             <div className="space-y-8 mb-12 max-h-[45vh] overflow-y-auto no-scrollbar pr-2">
                {cartItems.map(item => (
                   <div key={item.id} className="flex items-center justify-between gap-6 p-6 border-4 border-[#E8E4D9]/40 rounded-[32px] bg-[#FDF6E3]/20">
                      <div className="flex items-center gap-5 min-w-0">
                         <img src={item.imageUrl} className="w-20 h-20 rounded-2xl object-cover border-2 border-[#E8E4D9] shadow-sm flex-shrink-0" />
                         <div className="min-w-0">
                            <h4 className="font-black text-2xl truncate leading-tight mb-1">{item.name}</h4>
                            <p className="text-[#D62828] font-black text-lg">₹{item.price * item.qty}</p>
                         </div>
                      </div>
                      <div className="flex items-center gap-5 bg-white p-2 rounded-[24px] border-2 border-[#E8E4D9] shadow-sm">
                         <button onClick={() => removeFromCart(item)} className="p-3 text-[#2B2D42] hover:text-[#D62828] transition-colors"><Minus size={22} /></button>
                         <span className="text-2xl font-black w-10 text-center">{item.qty}</span>
                         <button onClick={() => addToCart(item)} className="p-3 bg-[#D62828] text-white rounded-2xl shadow-md"><Plus size={22} /></button>
                      </div>
                   </div>
                ))}
             </div>
             <div className="pt-12 border-t-4 border-[#E8E4D9]/40 space-y-12 bg-white">
                <div className="flex justify-between font-black text-4xl font-playfair"><span>Grand Total</span><span className="text-[#D62828]">₹{total}</span></div>
                <button onClick={handlePlaceOrder} className="w-full btn-bistro py-10 text-3xl shadow-2xl animate-pulse">Confirm & Cook</button>
             </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 z-[200] bg-white flex flex-col items-center justify-center p-12 text-center overflow-hidden">
           <div className="absolute inset-0 awning-stripes opacity-5 pointer-events-none"></div>
           <div className="w-48 h-48 bg-[#D62828] rounded-[48px] flex items-center justify-center mb-12 shadow-2xl animate-bounce border-[10px] border-white rotate-6">
              <ChefHat size={100} className="text-white" />
           </div>
           <h2 className="text-7xl font-playfair font-black text-[#2B2D42] mb-6">Chef is on it!</h2>
           <p className="text-3xl text-[#2B2D42]/60 max-w-lg mx-auto italic leading-relaxed">Relax and enjoy the atmosphere. Your gourmet selection is being prepared.</p>
        </div>
      )}
    </div>
  );
};

export default Menu;
