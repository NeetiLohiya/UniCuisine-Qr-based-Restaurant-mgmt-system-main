import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  ChefHat, 
  Bell, 
  UtensilsCrossed, 
  Clock, 
  ChevronLeft,
  Download,
  Plus,
  Zap,
  Gamepad2,
  Utensils,
  Receipt,
  CreditCard,
  Smartphone,
  ShieldCheck,
  X,
  Wallet
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const TrackOrder = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [sessionOrders, setSessionOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tableNo, setTableNo] = useState(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentStep, setPaymentStep] = useState('options'); // 'options', 'upi', 'processing', 'success'

  const fetchSessionData = async () => {
    try {
      const { data: currentOrder, error: curErr } = await supabase
        .from('orders')
        .select('table_no')
        .eq('id', orderId)
        .single();
      
      if (curErr) throw curErr;
      setTableNo(currentOrder.table_no);

      const { data: allActiveOrders, error: allErr } = await supabase
        .from('orders')
        .select(`*, order_items (quantity, menu_items (name, price))`)
        .eq('table_no', currentOrder.table_no)
        .in('status', ['new', 'preparing', 'ready', 'served'])
        .order('created_at', { ascending: true });

      if (allErr) throw allErr;
      setSessionOrders(allActiveOrders);
    } catch (err) { console.error(err.message); } finally { setLoading(false); }
  };

  useEffect(() => {
    fetchSessionData();
    const sub = supabase.channel(`table-updates`)
      .on('postgres_changes', { event: '*', table: 'orders' }, fetchSessionData)
      .on('postgres_changes', { event: '*', table: 'order_items' }, fetchSessionData)
      .subscribe();
    return () => supabase.removeChannel(sub);
  }, [orderId]);

  const aggregatedItems = sessionOrders.reduce((acc, order) => {
    order.order_items.forEach(item => {
      const name = item.menu_items?.name || 'Unknown';
      const price = item.menu_items?.price || 0;
      const existing = acc.find(i => i.name === name);
      if (existing) {
        existing.qty += item.quantity;
        existing.total += price * item.quantity;
      } else {
        acc.push({ name, price, qty: item.quantity, total: price * item.quantity });
      }
    });
    return acc;
  }, []);

  const subtotal = aggregatedItems.reduce((sum, i) => sum + i.total, 0);
  const gst = Math.round(subtotal * 0.05);
  const grandTotal = subtotal + gst;

  const generatePDF = () => {
    if (aggregatedItems.length === 0) return;
    const doc = new jsPDF();
    doc.setFontSize(28);
    doc.setTextColor(214, 40, 40);
    doc.text('UniCuisine Bistro', 105, 25, { align: 'center' });
    const tableData = aggregatedItems.map(item => [item.name, item.qty, `Rs. ${item.price}`, `Rs. ${item.total}`]);
    autoTable(doc, {
      startY: 50,
      head: [['Item Description', 'Qty', 'Unit Price', 'Amount']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [214, 40, 40] }
    });
    doc.save(`UniCuisine_Bill_Table_${tableNo}.pdf`);
  };

  const handlePayment = () => {
    setPaymentStep('processing');
    setTimeout(() => setPaymentStep('success'), 2000);
  };

  const currentOrder = sessionOrders.find(o => o.id === orderId) || sessionOrders[sessionOrders.length - 1];
  const status = currentOrder?.status || 'new';
  const stageMapping = { 'new': 1, 'preparing': 2, 'ready': 3, 'served': 4 };
  const currentStage = stageMapping[status] || 1;

  const stages = [
    { id: 1, label: 'Confirmed', icon: CheckCircle2 },
    { id: 2, label: 'Cooking', icon: ChefHat },
    { id: 3, label: 'Ready', icon: Bell },
    { id: 4, label: 'Served', icon: UtensilsCrossed },
  ];

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-16 h-16 border-8 border-[#D62828] border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="min-h-screen bg-[#FDF2C5] text-[#2B2D42] font-dmsans pb-20">
      
      {/* Header */}
      <header className="sticky top-0 z-50">
        <div className="awning-stripes h-24 w-full flex items-center justify-between px-6 md:px-12 shadow-md">
          <button onClick={() => navigate(`/menu/${tableNo}`)} className="p-3.5 bg-white text-[#D62828] rounded-2xl border-2 border-[#D62828] shadow-xl active:scale-95"><ChevronLeft size={28} /></button>
          <div className="flex flex-col items-center">
             <h1 className="text-3xl font-playfair font-black text-white drop-shadow-lg leading-none">Bistro Tracker</h1>
             <span className="text-[10px] font-black uppercase text-white/80 tracking-[0.3em] mt-2">Table Session #{tableNo}</span>
          </div>
          <button onClick={generatePDF} className="p-3.5 bg-white text-[#D62828] rounded-2xl border-2 border-[#D62828] shadow-xl"><Receipt size={28} /></button>
        </div>
        <div className="awning-fringe opacity-90"></div>
      </header>

      <div className="p-8 max-w-6xl mx-auto pt-20 space-y-16">
        
        {/* Status Card */}
        <div className="bistro-card p-12 relative overflow-hidden animate-in fade-in duration-700">
           <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none"><Utensils size={200} /></div>
           <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-10">
              <div className="space-y-4">
                 <h2 className="text-6xl font-playfair font-black text-[#2B2D42]">Your <span className="text-[#D62828]">Session</span></h2>
                 <p className="text-xl text-[#2B2D42]/60 italic">Tracking all {aggregatedItems.length} unique items across your orders.</p>
              </div>
              <div className="bg-[#D62828] p-8 rounded-[40px] text-white shadow-2xl border-8 border-white rotate-2">
                 <span className="block text-xs font-black uppercase tracking-[0.3em] mb-2 opacity-80">Total Outstanding</span>
                 <span className="text-5xl font-playfair font-black">₹{grandTotal}</span>
              </div>
           </div>

           <div className="flex justify-between relative px-10 mb-16">
              <div className="absolute top-8 left-0 w-full h-2 bg-[#E8B85D]/30"></div>
              <div className="absolute top-8 left-0 h-2 bg-[#D62828] transition-all duration-1000 shadow-xl" style={{ width: `${((currentStage - 1) / 3) * 100}%` }}></div>
              {stages.map((stage) => (
                <div key={stage.id} className="relative z-10 flex flex-col items-center gap-6">
                  <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center border-4 transition-all duration-700 ${
                    stage.id <= currentStage ? 'bg-[#D62828] border-white text-white shadow-2xl scale-125 rotate-3' : 'bg-white border-[#E8B85D] text-[#2B2D42]/20'
                  }`}>
                    <stage.icon size={32} />
                  </div>
                  <span className={`text-sm font-black uppercase tracking-widest ${stage.id === currentStage ? 'text-[#D62828] animate-pulse' : 'text-[#2B2D42]/40'}`}>
                    {stage.label}
                  </span>
                </div>
              ))}
           </div>
        </div>

        {/* Bill & Payment Section */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-16">
           
           <div className="lg:col-span-3 space-y-10">
              <div className="flex items-center gap-6">
                 <Receipt className="text-[#D62828]" size={36} />
                 <h3 className="text-4xl font-playfair font-black uppercase tracking-tight">Session Bill</h3>
              </div>
              <div className="bistro-card p-10 space-y-8 bg-white">
                 <div className="space-y-6">
                    {aggregatedItems.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center pb-6 border-b-4 border-[#E8B85D]/20 last:border-0">
                         <div className="flex items-center gap-6">
                            <div className="w-14 h-14 bg-[#D62828]/5 text-[#D62828] border-4 border-[#D62828]/10 flex items-center justify-center rounded-2xl font-black text-2xl">{item.qty}x</div>
                            <div>
                               <span className="block font-black text-2xl text-[#2B2D42]">{item.name}</span>
                               <span className="text-sm font-bold text-[#2B2D42]/40">₹{item.price} per unit</span>
                            </div>
                         </div>
                         <span className="text-2xl font-black text-[#D62828] font-playfair">₹{item.total}</span>
                      </div>
                    ))}
                 </div>
                 <div className="pt-10 border-t-[6px] border-[#D62828]/10 space-y-10">
                    <div className="space-y-2">
                      <div className="flex justify-between text-xl font-bold text-[#2B2D42]/40"><span>Subtotal</span><span>₹{subtotal}</span></div>
                      <div className="flex justify-between text-xl font-bold text-[#2B2D42]/40"><span>Tax (GST 5%)</span><span>₹{gst}</span></div>
                      <div className="flex justify-between items-center pt-4">
                         <span className="text-[#2B2D42] font-black uppercase tracking-widest text-lg">Amount Due</span>
                         <span className="text-5xl font-playfair font-black text-[#D62828]">₹{grandTotal}</span>
                      </div>
                    </div>
                    
                    {/* PAY NOW BUTTON */}
                    <button 
                      onClick={() => { setIsPaymentModalOpen(true); setPaymentStep('options'); }}
                      className="w-full btn-bistro py-10 text-3xl flex items-center justify-center gap-4 animate-bounce hover:animate-none shadow-2xl"
                    >
                      <CreditCard size={32} />
                      Settle & Pay Now
                    </button>
                 </div>
              </div>
           </div>

           <div className="lg:col-span-2 space-y-10">
              <div className="flex items-center gap-6">
                 <Gamepad2 className="text-[#D62828]" size={36} />
                 <h3 className="text-4xl font-playfair font-black uppercase tracking-tight">Wait Play</h3>
              </div>
              <div className="bistro-card p-10 h-[500px] flex flex-col relative overflow-hidden bg-white">
                 <div className="flex justify-between items-center mb-10">
                    <span className="text-xs font-black uppercase tracking-widest text-[#2B2D42]/40">Boredom Buster</span>
                    <div className="bg-[#D62828] text-white px-6 py-2 rounded-full shadow-lg border-4 border-white">
                       <span className="font-black text-xs">SCORE: <span id="game-score">0</span></span>
                    </div>
                 </div>
                 <div className="flex-1 bg-[#2B2D42]/5 rounded-[40px] border-4 border-[#E8B85D] relative overflow-hidden" id="game-container">
                    <canvas id="gameCanvas" className="w-full h-full"></canvas>
                    <div id="game-start-overlay" className="absolute inset-0 flex flex-col items-center justify-center bg-white/95 p-12 text-center">
                       <button onClick={startGame} className="btn-bistro px-16 py-6 text-3xl shadow-xl border-4 border-white">Play Catcher</button>
                    </div>
                 </div>
              </div>
           </div>

        </div>
      </div>

      {/* Payment Gateway Modal */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-[#2B2D42]/80 backdrop-blur-md" onClick={() => paymentStep !== 'processing' && setIsPaymentModalOpen(false)}></div>
          <div className="relative w-full max-w-2xl bg-[#FDF2C5] rounded-[60px] border-[12px] border-[#D62828] shadow-2xl overflow-hidden animate-in zoom-in duration-500">
            
            {/* Modal Header */}
            <div className="p-10 border-b-8 border-[#D62828] bg-white flex items-center justify-between">
              <div className="flex items-center gap-4">
                <ShieldCheck size={36} className="text-green-600" />
                <h2 className="text-4xl font-playfair font-black">Secure <span className="text-[#D62828]">Checkout</span></h2>
              </div>
              {paymentStep !== 'processing' && paymentStep !== 'success' && (
                <button onClick={() => setIsPaymentModalOpen(false)} className="p-3 bg-[#D62828]/10 text-[#D62828] rounded-2xl"><X size={32} /></button>
              )}
            </div>

            <div className="p-12 text-center">
              {paymentStep === 'options' && (
                <div className="space-y-10">
                  <div className="p-8 bg-white rounded-3xl border-4 border-[#E8B85D] shadow-inner">
                    <p className="text-[#2B2D42]/40 text-xs font-black uppercase tracking-widest mb-2">Total Amount Payable</p>
                    <p className="text-6xl font-playfair font-black text-[#D62828]">₹{grandTotal}</p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <button 
                      onClick={() => setPaymentStep('upi')}
                      className="bistro-card p-10 bg-white flex flex-col items-center gap-4 group hover:bg-[#D62828] hover:text-white transition-all"
                    >
                      <Smartphone size={48} className="text-[#D62828] group-hover:text-white group-hover:rotate-12 transition-all" />
                      <span className="text-xl font-black uppercase">UPI / Scan</span>
                    </button>
                    <button 
                      onClick={handlePayment}
                      className="bistro-card p-10 bg-white flex flex-col items-center gap-4 group hover:bg-[#D62828] hover:text-white transition-all"
                    >
                      <CreditCard size={48} className="text-[#D62828] group-hover:text-white group-hover:rotate-12 transition-all" />
                      <span className="text-xl font-black uppercase">Debit / Credit</span>
                    </button>
                  </div>
                </div>
              )}

              {paymentStep === 'upi' && (
                <div className="space-y-10">
                  <h3 className="text-2xl font-black">Scan QR to Pay</h3>
                  <div className="w-64 h-64 bg-white mx-auto p-4 rounded-3xl border-8 border-white shadow-2xl relative">
                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=MockPayment" alt="UPI QR" className="w-full h-full" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 bg-white/90 transition-opacity">
                      <button onClick={handlePayment} className="btn-bistro">Simulate Payment</button>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-[#2B2D42]/60 italic">Accepting all major UPI apps (GPay, PhonePe, Paytm)</p>
                  <button onClick={() => setPaymentStep('options')} className="text-[#D62828] font-black uppercase underline">Use different method</button>
                </div>
              )}

              {paymentStep === 'processing' && (
                <div className="py-20 space-y-10">
                  <div className="w-24 h-24 border-8 border-[#D62828] border-t-transparent rounded-full animate-spin mx-auto shadow-xl"></div>
                  <div>
                    <h3 className="text-3xl font-playfair font-black">Verifying Transaction...</h3>
                    <p className="text-[#2B2D42]/40 font-bold uppercase tracking-widest mt-4">Please do not close this window</p>
                  </div>
                </div>
              )}

              {paymentStep === 'success' && (
                <div className="py-10 space-y-10 animate-in zoom-in duration-500">
                  <div className="w-32 h-32 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto shadow-2xl border-8 border-white rotate-6 scale-110">
                    <ShieldCheck size={64} />
                  </div>
                  <div>
                    <h3 className="text-5xl font-playfair font-black text-green-600">Payment Successful!</h3>
                    <p className="text-xl text-[#2B2D42]/60 italic mt-4">Receipt has been generated and sent to your table.</p>
                  </div>
                  <button 
                    onClick={() => { setIsPaymentModalOpen(false); navigate('/'); }}
                    className="btn-bistro px-16 py-6 text-2xl shadow-xl w-full"
                  >
                    Done & Return Home
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function startGame() {
  const canvas = document.getElementById('gameCanvas');
  const container = document.getElementById('game-container');
  const overlay = document.getElementById('game-start-overlay');
  const scoreElement = document.getElementById('game-score');
  if (!canvas || !container) return;
  overlay.style.display = 'none';
  const ctx = canvas.getContext('2d');
  canvas.width = container.clientWidth;
  canvas.height = container.clientHeight;
  let score = 0;
  let basket = { x: canvas.width / 2, y: canvas.height - 50, w: 90, h: 12 };
  let foods = [];
  const foodEmojis = ['🍔', '🍕', '🌮', '🍩', '🍦'];
  function createFood() { foods.push({ x: Math.random() * (canvas.width - 20), y: -20, emoji: foodEmojis[Math.floor(Math.random() * foodEmojis.length)], speed: 2.5 + Math.random() * 3.5 }); }
  container.onmousemove = (e) => { const rect = canvas.getBoundingClientRect(); basket.x = e.clientX - rect.left - basket.w / 2; };
  function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#D62828'; ctx.beginPath(); ctx.roundRect(basket.x, basket.y, basket.w, basket.h, 6); ctx.fill();
    if (Math.random() < 0.025) createFood();
    for (let i = foods.length - 1; i >= 0; i--) {
      let f = foods[i]; f.y += f.speed; ctx.font = '32px serif'; ctx.fillText(f.emoji, f.x, f.y);
      if (f.y > basket.y && f.y < basket.y + basket.h && f.x > basket.x && f.x < basket.x + basket.w) { foods.splice(i, 1); score += 10; scoreElement.innerText = score; }
      else if (f.y > canvas.height) foods.splice(i, 1);
    }
    requestAnimationFrame(update);
  }
  update();
}

export default TrackOrder;
