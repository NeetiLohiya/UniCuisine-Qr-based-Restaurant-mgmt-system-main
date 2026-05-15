import { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit2, 
  Trash2, 
  ChevronRight,
  MoreVertical,
  Layers,
  X,
  UtensilsCrossed,
  Flame,
  Leaf
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

const MenuManager = () => {
  const [activeCategory, setActiveCategory] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [newItem, setNewItem] = useState({
    name: '',
    price: '',
    description: '',
    category_id: '',
    is_veg: true,
    available: true
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: catData, error: catError } = await supabase
        .from('categories')
        .select('*')
        .order('name');
      
      if (catError) throw catError;
      const categoriesList = catData || [];
      setCategories(categoriesList);
      
      if (categoriesList.length > 0) {
        if (!activeCategory) setActiveCategory(categoriesList[0].name);
        setNewItem(prev => ({ ...prev, category_id: categoriesList[0].id }));
      }

      const { data: itemData, error: itemError } = await supabase
        .from('menu_items')
        .select(`*, categories(name)`)
        .order('name');
      
      if (itemError) throw itemError;
      setMenuItems(itemData || []);
    } catch (err) {
      console.error('Menu fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveItem = async () => {
    if (!newItem.name || !newItem.price || !newItem.category_id) {
      alert('Please fill all required fields');
      return;
    }
    try {
      const { error } = await supabase.from('menu_items').insert([newItem]);
      if (error) throw error;
      setShowAddModal(false);
      setNewItem({
        name: '',
        price: '',
        description: '',
        category_id: categories[0]?.id || '',
        is_veg: true,
        available: true
      });
      fetchData();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const filteredItems = menuItems.filter(item => 
    activeCategory ? item.categories?.name === activeCategory : true
  );

  if (loading && categories.length === 0) return <div className="h-[60vh] flex items-center justify-center"><div className="w-12 h-12 border-4 border-[#D62828] border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="flex flex-col lg:flex-row gap-10 h-full animate-in fade-in duration-500 pb-20">
      
      {/* Categories Sidebar */}
      <div className="w-full lg:w-72 flex flex-col gap-6">
        <button className="w-full btn-bistro py-5 flex items-center justify-center gap-3 shadow-xl">
          <Plus size={24} />
          New Category
        </button>
        
        <div className="bg-white border-4 border-[#E8B85D] rounded-[32px] p-4 space-y-2 shadow-lg">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.name)}
              className={`w-full flex items-center justify-between p-5 rounded-2xl transition-all group ${
                activeCategory === cat.name 
                ? 'bg-[#D62828] text-white shadow-lg scale-105' 
                : 'text-[#2B2D42]/40 hover:bg-[#FDF2C5] hover:text-[#2B2D42]'
              }`}
            >
              <div className="flex items-center gap-4">
                <Layers size={20} className={activeCategory === cat.name ? 'text-white' : 'text-[#D62828]'} />
                <span className="font-black text-sm uppercase tracking-tight">{cat.name}</span>
              </div>
              <ChevronRight size={16} className={activeCategory === cat.name ? 'text-white' : 'opacity-0 group-hover:opacity-100'} />
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row items-center justify-between bg-white border-4 border-[#E8B85D] p-6 rounded-[32px] gap-6 shadow-xl">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-[#2B2D42]/40" size={20} />
            <input 
              type="text" 
              placeholder="Search dishes..."
              className="w-full bg-[#FDF2C5] border-2 border-[#E8B85D] rounded-2xl py-4 pl-14 pr-4 focus:border-[#D62828] outline-none font-bold"
            />
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="w-full sm:w-auto btn-outline-bistro px-10 py-4 flex items-center justify-center gap-3 shadow-lg"
          >
            <Plus size={24} />
            Add Dish
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 overflow-y-auto no-scrollbar pr-4">
          {filteredItems.map(item => (
            <div key={item.id} className="bistro-card p-8 bg-white group hover:border-[#D62828] transition-all">
              <div className="flex items-center gap-6">
                <div className={`w-24 h-24 rounded-3xl flex items-center justify-center border-4 ${item.is_veg ? 'bg-green-50 border-green-200 text-green-600' : 'bg-red-50 border-red-200 text-red-600'}`}>
                  {item.is_veg ? <Leaf size={40} /> : <Flame size={40} />}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`w-3 h-3 rounded-full ${item.is_veg ? 'bg-green-500' : 'bg-red-500'} border-2 border-white shadow-sm`}></div>
                    <h4 className="font-black text-2xl tracking-tight text-[#2B2D42]">{item.name}</h4>
                  </div>
                  <p className="text-[#D62828] font-black text-xl font-playfair">₹{item.price}</p>
                </div>

                <div className="flex flex-col items-end gap-4">
                  <div className="flex gap-2">
                    <button className="p-3 bg-[#FDF2C5] border-2 border-[#E8B85D] rounded-xl text-[#2B2D42]/40 hover:text-[#D62828] transition-all"><Edit2 size={18} /></button>
                    <button className="p-3 bg-[#FDF2C5] border-2 border-[#E8B85D] rounded-xl text-[#2B2D42]/40 hover:text-red-600 transition-all"><Trash2 size={18} /></button>
                  </div>
                  <span className={`text-[10px] font-black uppercase px-4 py-2 rounded-full border-2 ${
                    item.available ? 'bg-green-50 border-green-200 text-green-600' : 'bg-red-50 border-red-200 text-red-600'
                  }`}>
                    {item.available ? 'In Stock' : 'Sold Out'}
                  </span>
                </div>
              </div>
            </div>
          ))}
          {filteredItems.length === 0 && (
             <div className="col-span-full py-32 text-center bistro-card bg-white italic text-[#2B2D42]/30 font-bold">
                No dishes found in this category. Click "Add Dish" to start your menu!
             </div>
          )}
        </div>
      </div>

      {/* Add Modal Placeholder */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
           <div className="absolute inset-0 bg-[#2B2D42]/80 backdrop-blur-md" onClick={() => setShowAddModal(false)}></div>
           <div className="relative bg-white w-full max-w-2xl rounded-[60px] border-[12px] border-[#D62828] p-16 shadow-2xl animate-in zoom-in duration-500">
              <h2 className="text-4xl font-playfair font-black mb-12">New Dish Entry</h2>
              <div className="space-y-8">
                 <input type="text" placeholder="Dish Name" className="input-bistro w-full py-6 text-xl" />
                 <input type="number" placeholder="Price (₹)" className="input-bistro w-full py-6 text-xl" />
                 <button onClick={handleSaveItem} className="w-full btn-bistro py-8 text-2xl">Create Masterpiece</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default MenuManager;
