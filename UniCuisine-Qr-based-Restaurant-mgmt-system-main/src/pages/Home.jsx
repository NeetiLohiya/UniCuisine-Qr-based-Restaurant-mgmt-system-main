import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  QrCode, 
  ChevronRight, 
  ChefHat, 
  Star, 
  X,
  Maximize2,
  Settings,
  Flame,
  LayoutDashboard,
  Lock,
  User,
  ArrowLeft,
  Utensils
} from 'lucide-react';
import { Html5QrcodeScanner } from "html5-qrcode";

const Home = () => {
  const navigate = useNavigate();
  const [showScanner, setShowScanner] = useState(false);
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [staffRole, setStaffRole] = useState(null);
  const [manualTable, setManualTable] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    let scanner = null;
    if (showScanner) {
      scanner = new Html5QrcodeScanner("reader", { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
      });
      scanner.render((decodedText) => {
        const tId = decodedText.split('/').pop();
        if (tId) {
          scanner.clear();
          navigate(`/menu/${tId}`);
        }
      }, () => {});
    }
    return () => { if (scanner) scanner.clear().catch(e => console.error(e)); };
  }, [showScanner, navigate]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (username && password) {
      if (staffRole === 'admin') navigate('/admin');
      else navigate('/kitchen');
      setShowStaffModal(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF2C5] text-[#2B2D42] font-dmsans overflow-x-hidden">
      
      {/* Background Animated Particles (Bistro Flair) */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {[...Array(8)].map((_, i) => (
          <div 
            key={i}
            className="absolute animate-float opacity-20 text-4xl"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${10 + Math.random() * 10}s`
            }}
          >
            {['🍕', '🥗', '🍔', '🍦', '🍩', '🥐'][i % 6]}
          </div>
        ))}
      </div>

      {/* Red & White Striped Awning */}
      <div className="fixed top-0 left-0 w-full z-50">
        <div className="awning-stripes h-24 md:h-32 w-full flex items-center justify-between px-8 md:px-20 shadow-xl border-b-4 border-[#b12020]">
          <div className="flex items-center gap-5">
             <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center border-4 border-[#D62828] shadow-2xl relative">
                <Utensils className="text-[#D62828]" size={28} />
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full animate-ping"></div>
             </div>
             <span className="text-3xl md:text-4xl font-playfair font-black text-white drop-shadow-[0_4px_4px_rgba(0,0,0,0.3)]">
                Uni<span className="text-white/80">Cuisine</span>
             </span>
          </div>
          <button 
            onClick={() => { setShowStaffModal(true); setStaffRole(null); }}
            className="bg-white text-[#D62828] px-8 py-3 rounded-2xl text-sm font-black uppercase tracking-widest border-4 border-[#D62828] hover:bg-[#D62828] hover:text-white transition-all shadow-xl active:scale-95"
          >
            Staff Entry
          </button>
        </div>
        <div className="awning-fringe shadow-lg"></div>
      </div>

      {/* Main Content */}
      <main className="relative pt-48 pb-20 px-6 max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-center min-h-screen z-10">
        
        {/* Left Side: Text & Actions */}
        <div className="flex-1 text-center lg:text-left space-y-10 animate-in fade-in slide-in-from-left-10 duration-1000">
          <div className="inline-block bg-[#D62828] text-white px-6 py-2 rounded-full text-xs font-black uppercase tracking-[0.4em] shadow-2xl animate-bounce">
            ✦ Authentic Bistro Experience ✦
          </div>

          <h1 className="text-6xl md:text-8xl font-playfair font-black leading-tight text-[#2B2D42]">
            Gourmet <br />
            <span className="text-[#D62828] relative">
              Flow.
              <svg className="absolute -bottom-2 left-0 w-full h-4 text-[#D62828]/20" viewBox="0 0 100 20" preserveAspectRatio="none">
                <path d="M0 10 Q 25 20 50 10 T 100 10" stroke="currentColor" strokeWidth="8" fill="none" />
              </svg>
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-[#2B2D42]/60 max-w-xl leading-relaxed italic">
            "Taste the art of digital dining. Scan your table, choose your masterpiece, and let us handle the rest."
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-8 pt-12">
            <button 
              onClick={() => setShowScanner(true)}
              className="btn-bistro px-14 py-6 text-2xl flex items-center gap-4 shadow-[10px_10px_0px_rgba(214,40,40,0.2)] hover:shadow-none transition-all active:translate-x-1 active:translate-y-1 group"
            >
              <QrCode size={32} className="group-hover:rotate-12 transition-transform" />
              Scan to Dine
            </button>
            
            <button 
              onClick={() => document.getElementById('manual-section').scrollIntoView({ behavior: 'smooth' })}
              className="btn-outline-bistro px-14 py-6 text-2xl flex items-center gap-4 bg-white border-4"
            >
              Enter Table
              <ChevronRight size={28} />
            </button>
          </div>
        </div>

        {/* Right Side: Floating Mascot */}
        <div className="flex-1 relative mt-20 lg:mt-0 animate-in fade-in slide-in-from-right-10 duration-1000">
           <div className="relative w-full max-w-lg mx-auto">
              <img 
                src="/cartoon_chef_matched.png" 
                alt="Chef Mascot" 
                className="relative z-10 w-full h-auto animate-float-slow"
              />
           </div>
        </div>
      </main>

      {/* Manual Entry */}
      <div id="manual-section" className="min-h-screen w-full flex items-center justify-center p-8 bg-[#F7DC6F]/20">
        <div className="bistro-card w-full max-w-2xl p-16 md:p-24 text-center space-y-12">
          <div className="w-28 h-28 bg-[#D62828] rounded-[32px] flex items-center justify-center mx-auto border-4 border-white shadow-2xl rotate-3">
            <Maximize2 size={48} className="text-white" />
          </div>
          <h2 className="text-6xl font-playfair font-black">Identify Table</h2>
          <div className="space-y-8">
            <input 
              type="number" 
              placeholder="00" 
              value={manualTable}
              onChange={e => setManualTable(e.target.value)}
              className="input-bistro w-full py-10 text-center text-6xl font-playfair font-black text-[#D62828] border-4"
            />
            <button 
              onClick={() => manualTable && navigate(`/menu/${manualTable}`)}
              className="w-full btn-bistro py-8 text-3xl shadow-[8px_8px_0px_rgba(214,40,40,0.2)] hover:shadow-none transition-all"
            >
              Start My Feast
            </button>
          </div>
        </div>
      </div>

      {/* Staff Login Modal */}
      {showStaffModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-[#2B2D42]/70 backdrop-blur-md" onClick={() => setShowStaffModal(false)}></div>
          <div className="relative w-full max-w-2xl bg-white rounded-[60px] p-16 border-[12px] border-[#D62828] shadow-2xl animate-in zoom-in duration-500 overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#D62828]/10 rounded-full blur-3xl"></div>
            
            <div className="flex justify-between items-center mb-16 relative z-10">
              <h2 className="text-5xl font-playfair font-black text-[#2B2D42]">
                {staffRole ? (staffRole === 'admin' ? 'Manager Login' : 'Chef Login') : 'Staff Portal'}
              </h2>
              <button onClick={() => setShowStaffModal(false)} className="p-4 bg-[#D62828]/5 text-[#D62828] rounded-full hover:bg-[#D62828] hover:text-white transition-all"><X size={36} /></button>
            </div>

            {!staffRole ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 relative z-10">
                <button onClick={() => setStaffRole('admin')} className="bistro-card p-12 text-left group hover:bg-[#D62828] hover:text-white transition-all">
                  <LayoutDashboard size={60} className="text-[#D62828] group-hover:text-white mb-8 transition-transform group-hover:rotate-12" />
                  <h3 className="text-3xl font-black mb-4 leading-none">Management</h3>
                  <p className="text-sm opacity-60">Control the business.</p>
                </button>
                <button onClick={() => setStaffRole('kitchen')} className="bistro-card p-12 text-left group hover:bg-[#D62828] hover:text-white transition-all">
                  <Flame size={60} className="text-[#D62828] group-hover:text-white mb-8 transition-transform group-hover:rotate-12" />
                  <h3 className="text-3xl font-black mb-4 leading-none">The Kitchen</h3>
                  <p className="text-sm opacity-60">Manage live orders.</p>
                </button>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="space-y-10 relative z-10">
                <div className="space-y-8">
                  <div className="relative">
                    <User className="absolute left-8 top-1/2 -translate-y-1/2 text-[#2B2D42]/40" size={32} />
                    <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} className="input-bistro w-full py-8 pl-20 pr-8 text-2xl border-4" />
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-8 top-1/2 -translate-y-1/2 text-[#2B2D42]/40" size={32} />
                    <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="input-bistro w-full py-8 pl-20 pr-8 text-2xl border-4" />
                  </div>
                </div>
                <div className="flex gap-8 pt-6">
                  <button type="button" onClick={() => setStaffRole(null)} className="flex-1 btn-outline-bistro py-8 flex items-center justify-center gap-4 text-2xl bg-white border-4">
                    <ArrowLeft size={32} /> Back
                  </button>
                  <button type="submit" className="flex-[2] btn-bistro py-8 text-3xl shadow-2xl">Verify & Enter</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* QR Scanner */}
      {showScanner && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-[#2B2D42]/90 backdrop-blur-xl" onClick={() => setShowScanner(false)}></div>
          <div className="relative w-full max-w-3xl bg-white rounded-[60px] overflow-hidden border-[16px] border-[#D62828] shadow-2xl">
            <div className="p-12 border-b-4 border-[#D62828]/10 flex items-center justify-between">
              <h3 className="text-3xl font-playfair font-black uppercase tracking-tight">Syncing with Table</h3>
              <button onClick={() => setShowScanner(false)} className="p-4 bg-[#D62828]/10 text-[#D62828] rounded-full"><X size={32} /></button>
            </div>
            <div className="p-12">
              <div id="reader" className="w-full rounded-[40px] overflow-hidden border-8 border-dashed border-[#D62828]/20 aspect-square shadow-inner"></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
