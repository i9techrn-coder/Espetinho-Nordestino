import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { products as defaultProducts, categories as defaultCategories } from '../data/products';
import { 
  BarChart3, Package, ClipboardList, Settings, 
  DollarSign, ShoppingCart, CheckCircle, Users,
  Power, Edit2, Edit, Trash2, Search, Plus, Clock, User, MapPin,
  Smartphone, Upload, X, Save, Calendar, Shield, LayoutGrid, Key, RefreshCw, Check, LogOut,
  Volume2, VolumeX, Truck, Home, ShoppingBag, Minus
} from 'lucide-react';


export default function AdminPanel() {
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [period, setPeriod] = useState('Dia');
  const [customDate, setCustomDate] = useState(new Date().toLocaleDateString('sv-SE'));
  const { 
    isStoreOpenManual, toggleStore, 
    team, setTeam, 
    pixConfig, setPixConfig, 
    contactConfig, setContactConfig,
    categories, setCategories, 
    products, setProducts,
    orderMethods, setOrderMethods,
    schedule, setSchedule,
    tables, setTables,
    orders, logout, currentUser, refreshData
  } = useStore();
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem('jana_sound') === 'true');
  const [isRefreshing, setIsRefreshing] = useState(false);
  // Using a shorter, more reliable sound
  const audioRef = useRef(new Audio('https://www.soundjay.com/buttons/sounds/button-09.mp3'));
  const prevOrdersCount = useRef(orders.length);

  useEffect(() => {
    // Play sound if enabled and orders increase
    if (soundEnabled && orders.length > prevOrdersCount.current) {
      const playSound = async () => {
        try {
          audioRef.current.currentTime = 0;
          await audioRef.current.play();
        } catch (e) {
          console.error("Audio play failed:", e);
        }
      };
      playSound();
    }
    prevOrdersCount.current = orders.length;
  }, [orders.length, soundEnabled]);

  const toggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    localStorage.setItem('jana_sound', newState.toString());
    if (newState) {
      // "Prime" the audio on user interaction
      audioRef.current.play().then(() => {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }).catch(e => console.log("Priming audio:", e));
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshData();
    setTimeout(() => setIsRefreshing(false), 500);
  };
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 size={20} /> },
    { id: 'produtos', label: 'Produtos', icon: <Package size={20} /> },
    { id: 'pedidos', label: 'Pedidos', icon: <ClipboardList size={20} /> },
    { id: 'equipe', label: 'Equipe', icon: <Users size={20} /> },
    { id: 'mesas', label: 'Mesas', icon: <LayoutGrid size={20} /> },
    { id: 'horarios', label: 'Horários', icon: <Calendar size={20} /> },
    { id: 'config', label: 'Geral', icon: <Settings size={20} /> },
  ];

  const handleResetToDefaults = () => {
    if(confirm('Isso irá substituir seus produtos atuais pelos produtos oficiais (Asa, Calabresa, etc) e categorias. Deseja continuar?')) {
      setProducts(defaultProducts);
      setCategories(defaultCategories);
      alert('Produtos restaurados com sucesso!');
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50 text-slate-900 font-sans overflow-x-auto">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-24 lg:w-64 bg-white border-r border-slate-200 flex-col fixed h-full z-40 shadow-xl shadow-slate-200/50 transition-all duration-300 overflow-y-auto no-scrollbar">
        <div className="p-4 pb-12 flex-1 flex flex-col min-h-max gap-4">
        <div className="flex items-center gap-4 px-3 mb-12 overflow-hidden py-4">
          <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center text-white shrink-0 font-black italic text-xl shadow-lg ring-4 ring-red-50">J</div>
          <div className="hidden md:block">
            <span className="font-black text-lg leading-tight uppercase italic block">Admin</span>
            <span className="text-[8px] font-black opacity-30 uppercase tracking-[0.2em]">Espetinho Nordestino</span>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {menuItems.map(item => (
            <button 
              key={item.id}
              onClick={() => setActiveMenu(item.id)}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all font-black text-sm relative group
                ${activeMenu === item.id ? 'bg-red-600 text-white shadow-2xl shadow-red-600/30 active:scale-95' : 'text-slate-400 hover:bg-slate-50'}
              `}
            >
              <div className={activeMenu === item.id ? 'scale-110 transition-transform' : ''}>{item.icon}</div>
              <span className="hidden md:block uppercase tracking-widest text-[10px]">{item.label}</span>
              {activeMenu === item.id && <div className="absolute right-3 w-1.5 h-1.5 bg-white rounded-full hidden md:block" />}
            </button>
          ))}
        </nav>

        <div className="pt-6 border-t border-slate-100 px-2 space-y-3">
           <button 
            onClick={handleResetToDefaults}
            className="w-full p-4 rounded-2xl text-[8px] font-black transition-all flex items-center justify-center gap-2 hover:bg-slate-50 text-slate-400 uppercase tracking-widest"
          >
            <RefreshCw size={12} />
            <span className="hidden md:block">Restaurar Menu</span>
          </button>
          
          <button 
            onClick={toggleStore}
            className={`w-full p-4 md:p-5 rounded-2xl text-[10px] font-black transition-all flex flex-col md:flex-row items-center justify-center gap-2 active:scale-95 shadow-xl
              ${isStoreOpenManual 
                ? 'bg-green-600 text-white shadow-green-600/20 hover:bg-green-700' 
                : 'bg-red-600 text-white shadow-red-600/20 hover:bg-red-700'}
            `}
          >
            <div className={`p-2 rounded-xl bg-white/20 ${isStoreOpenManual ? 'animate-pulse' : ''}`}>
              <Power size={14} />
            </div>
            <div className="flex flex-col items-center md:items-start leading-none gap-1">
              <span className="hidden md:block uppercase tracking-[0.1em] text-[8px] opacity-70">Status Loja</span>
              <span className="uppercase tracking-widest text-[9px]">{isStoreOpenManual ? 'Aberta' : 'Fechada'}</span>
            </div>
          </button>

          <button 
            onClick={toggleSound}
            className={`w-full p-4 md:p-5 rounded-2xl text-[10px] font-black transition-all flex flex-col md:flex-row items-center justify-center gap-2 active:scale-95 shadow-xl
              ${soundEnabled 
                ? 'bg-blue-600 text-white shadow-blue-600/20 hover:bg-blue-700' 
                : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}
            `}
          >
            <div className={`p-2 rounded-xl ${soundEnabled ? 'bg-white/20 animate-pulse' : 'bg-slate-400/20'}`}>
              {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </div>
            <div className="flex flex-col items-center md:items-start leading-none gap-1">
              <span className="hidden md:block uppercase tracking-[0.1em] text-[8px] opacity-70">Aviso Sonoro</span>
              <span className="uppercase tracking-widest text-[9px]">{soundEnabled ? 'Ligado' : 'Desligado'}</span>
            </div>
          </button>
          <button 
            onClick={handleRefresh}
            className={`w-full p-4 rounded-2xl text-[10px] font-black transition-all flex items-center justify-center md:justify-start gap-4 uppercase tracking-widest ${isRefreshing ? 'bg-red-50 text-red-600' : 'text-slate-300 hover:bg-slate-50'}`}
          >
            <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
            <span className="hidden md:block">Sincronizar</span>
          </button>

          <button 
            onClick={handleLogout}
            className="w-full p-4 rounded-2xl text-[10px] font-black transition-all flex items-center justify-center md:justify-start gap-4 hover:bg-red-50 text-slate-300 hover:text-red-600 uppercase tracking-widest"
          >
            <LogOut size={16} />
            <span className="hidden md:block">Sair</span>
          </button>
        </div>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-6 left-6 right-6 z-50 bg-slate-900/90 backdrop-blur-xl rounded-[2.5rem] p-2 flex justify-around items-center border border-white/10 shadow-2xl">
        {menuItems.slice(0, 5).map(item => (
          <button 
            key={item.id}
            onClick={() => setActiveMenu(item.id)}
            className={`p-4 rounded-full transition-all ${activeMenu === item.id ? 'bg-red-600 text-white shadow-lg shadow-red-600/40' : 'text-white/40'}`}
          >
            {item.icon}
          </button>
        ))}
        <button onClick={() => setActiveMenu('config')} className={`p-4 rounded-full transition-all ${activeMenu === 'config' ? 'bg-red-600 text-white' : 'text-white/40'}`}><Settings size={20}/></button>
      </nav>

      <main className="flex-1 md:ml-24 lg:ml-64 p-4 md:p-12 animate-fade-in pb-32 w-full min-w-[320px]">
        <div className="md:hidden flex items-center justify-between mb-8 px-2 gap-3">
           <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-white font-black italic shadow-lg">J</div>
           <div className="flex gap-2">
             <button onClick={toggleSound} className={`p-2 rounded-xl border transition-all ${soundEnabled ? 'bg-green-600 text-white border-green-500 shadow-lg shadow-green-600/20' : 'bg-white text-slate-300 border-slate-100'}`}>
               {soundEnabled ? <Volume2 size={18} className="animate-pulse" /> : <VolumeX size={18} />}
             </button>
             <button onClick={toggleStore} className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest ${isStoreOpenManual ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
               {isStoreOpenManual ? 'Loja Aberta' : 'Loja Fechada'}
             </button>
           </div>
        </div>
        {activeMenu === 'dashboard' && <AdminDashboard orders={orders} period={period} setPeriod={setPeriod} customDate={customDate} setCustomDate={setCustomDate} />}
        {activeMenu === 'produtos' && <AdminProducts categories={categories} products={products} />}
        {activeMenu === 'pedidos' && <AdminOrders orders={orders} />}
        {activeMenu === 'equipe' && <AdminTeam team={team} setTeam={setTeam} tables={tables} />}
        {activeMenu === 'mesas' && <AdminTables tables={tables} setTables={setTables} />}
        {activeMenu === 'horarios' && <AdminSchedule schedule={schedule} setSchedule={setSchedule} />}
        {activeMenu === 'config' && <AdminConfig />}
      </main>
    </div>
  );
}

const formatBRL = (value) =>
  value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function AdminDashboard({ orders, period, setPeriod, customDate, setCustomDate }) {
  const { resetOrders, currentUser } = useStore();


  const isAdmin = currentUser?.login === 'admin';

  const getLogicalDate = (timestamp) => {
    const d = new Date(timestamp);
    if (d.getHours() < 6) {
      d.setDate(d.getDate() - 1);
    }
    return d.toLocaleDateString('sv-SE');
  };

  const isWithinPeriod = (timestamp) => {
    if (!timestamp) return false;
    const now = new Date();
    const logicalNow = getLogicalDate(now);
    const logicalOrder = getLogicalDate(timestamp);
    
    if (!logicalOrder) return false;

    const [yearNowStr, monthNowStr, dayNowStr] = logicalNow.split('-');
    const [yearOrdStr, monthOrdStr, dayOrdStr] = logicalOrder.split('-');

    const yearNow = parseInt(yearNowStr, 10);
    const monthNow = parseInt(monthNowStr, 10);
    
    const yearOrd = parseInt(yearOrdStr, 10);
    const monthOrd = parseInt(monthOrdStr, 10);

    if (period === 'Dia') {
      return logicalOrder === logicalNow;
    }
    if (period === 'Semana') {
      const dNow = new Date(yearNow, monthNow - 1, parseInt(dayNowStr, 10));
      const dOrd = new Date(yearOrd, monthOrd - 1, parseInt(dayOrdStr, 10));
      const diffTime = dNow - dOrd;
      const diffDays = diffTime / (1000 * 60 * 60 * 24);
      return diffDays >= 0 && diffDays <= 7;
    }
    if (period === 'Mês') {
      return yearOrd === yearNow && monthOrd === monthNow;
    }
    if (period === 'Ano') {
      return yearOrd === yearNow;
    }
    if (period === 'Data') {
      return logicalOrder === customDate;
    }
    return true;
  };

  const filteredOrders = orders.filter(o => isWithinPeriod(o.timestamp));
  const revenue = filteredOrders.filter(o => o.status === 'finalizado').reduce((acc, curr) => acc + curr.total, 0);
  const openCount = filteredOrders.filter(o => o.status === 'aberto').length;
  const salesCount = filteredOrders.filter(o => o.status === 'finalizado').length;

  // Product sales summary
  const productSales = {};
  filteredOrders.filter(o => o.status === 'finalizado').forEach(order => {
    order.items.forEach(item => {
      if (!productSales[item.name]) {
        productSales[item.name] = { qty: 0, total: 0 };
      }
      productSales[item.name].qty += item.qty;
      productSales[item.name].total += item.price * item.qty;
    });
  });

  const topProducts = Object.entries(productSales)
    .sort((a, b) => b[1].qty - a[1].qty)
    .slice(0, 10);

  // Waiter sales summary
  const waiterSales = {};
  filteredOrders.filter(o => o.status === 'finalizado').forEach(order => {
    const waiterName = order.waiterName || (order.origin === 'Online' ? 'Online' : 'Balcão/Sist.');
    if (!waiterSales[waiterName]) {
      waiterSales[waiterName] = 0;
    }
    waiterSales[waiterName] += order.total;
  });

  const topWaiters = Object.entries(waiterSales)
    .sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-10 max-w-7xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tighter italic uppercase">Dash<span className="text-red-600">board</span></h2>
          <div className="flex items-center gap-4 mt-2">
            <p className="text-[10px] font-black opacity-30 uppercase tracking-[0.3em]">Visão geral • {period}</p>
            {isAdmin && (
              <button 
                onClick={() => { if(confirm('⚠️ ATENÇÃO: Isso irá apagar todo o histórico de vendas. Deseja continuar?')) resetOrders(); }}
                className="bg-red-50 text-red-600 px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-red-100 transition-all border border-red-100"
              >
                Zerar Vendas
              </button>
            )}
          </div>
        </div>
        <div className="flex bg-white rounded-2xl p-1.5 shadow-xl shadow-slate-200/50 border border-slate-100 w-full overflow-x-auto no-scrollbar scroll-smooth">
          <div className="flex gap-1 min-w-max">
            {['Dia', 'Semana', 'Mês', 'Ano', 'Data'].map(p => (
              <button key={p} onClick={() => setPeriod(p)} className={`px-6 md:px-8 py-3 rounded-xl text-[9px] md:text-[10px] font-black transition-all uppercase tracking-widest whitespace-nowrap ${period === p ? 'bg-red-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}>{p}</button>
            ))}
            {period === 'Data' && (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-100 ml-2 animate-fade-in">
                <input 
                  type="date" 
                  value={customDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                  className="bg-slate-50 border-none rounded-xl px-4 py-2 text-[10px] font-black focus:ring-2 focus:ring-red-600 transition-all outline-none"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {[
          { label: 'Bruto Finalizado', value: `R$ ${formatBRL(revenue)}`, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Mesas Abertas', value: openCount, color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Pedidos Concluídos', value: salesCount, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Ticket Médio', value: `R$ ${formatBRL(revenue / Math.max(1, salesCount))}`, color: 'text-purple-600', bg: 'bg-purple-50' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] border border-slate-100 shadow-sm transition-all hover:shadow-2xl hover:-translate-y-1 group relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-24 h-24 ${stat.bg} rounded-full -mr-12 -mt-12 blur-2xl opacity-50`} />
            <p className="text-[9px] font-black uppercase opacity-20 tracking-widest mb-2 relative z-10">{stat.label}</p>
            <h3 className={`text-2xl md:text-3xl font-black ${stat.color} tracking-tighter italic relative z-10 font-sans`}>{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <h3 className="text-xl md:text-2xl font-black text-slate-800 tracking-tighter italic uppercase">Produtos <span className="text-red-600">Mais Vendidos</span></h3>
          <div className="bg-white rounded-[2.5rem] md:rounded-[3.5rem] border border-slate-100 overflow-hidden shadow-xl shadow-slate-200/20">
            {topProducts.length === 0 ? (
              <div className="p-12 text-center opacity-30 italic font-black uppercase text-[10px] tracking-widest">Nenhum dado para este período</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[300px]">
                  <thead>
                    <tr className="text-[9px] md:text-[10px] uppercase font-black opacity-30 border-b border-slate-100">
                      <th className="px-6 py-4 md:px-8 md:py-6">Produto</th>
                      <th className="px-6 py-4 md:px-8 md:py-6 text-center">Qtd</th>
                      <th className="px-6 py-4 md:px-8 md:py-6 text-right">Fat.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {topProducts.map(([name, data]) => (
                      <tr key={name} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 md:px-8 md:py-6">
                          <p className="font-black text-slate-800 italic uppercase text-[10px] md:text-xs">{name}</p>
                        </td>
                        <td className="px-6 py-4 md:px-8 md:py-6 text-center font-black text-slate-400 font-sans text-xs">{data.qty}x</td>
                        <td className="px-6 py-4 md:px-8 md:py-6 text-right font-black text-red-600 text-sm md:text-base tracking-tighter italic font-sans">R$ {formatBRL(data.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-xl md:text-2xl font-black text-slate-800 tracking-tighter italic uppercase">Vendas por <span className="text-red-600">Garçom</span></h3>
          <div className="bg-white rounded-[2.5rem] md:rounded-[3.5rem] border border-slate-100 overflow-hidden shadow-xl shadow-slate-200/20">
            {topWaiters.length === 0 ? (
              <div className="p-12 text-center opacity-30 italic font-black uppercase text-[10px] tracking-widest">Nenhum dado para este período</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[300px]">
                  <thead>
                    <tr className="text-[9px] md:text-[10px] uppercase font-black opacity-30 border-b border-slate-100">
                      <th className="px-6 py-4 md:px-8 md:py-6">Garçom / Origem</th>
                      <th className="px-6 py-4 md:px-8 md:py-6 text-right">Total Vendido</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {topWaiters.map(([name, total]) => (
                      <tr key={name} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 md:px-8 md:py-6 flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400"><User size={14} /></div>
                          <p className="font-black text-slate-800 italic uppercase text-[10px] md:text-xs">{name}</p>
                        </td>
                        <td className="px-6 py-4 md:px-8 md:py-6 text-right font-black text-green-600 text-sm md:text-base tracking-tighter italic font-sans">R$ {formatBRL(total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminProducts({ categories, products }) {
  const { setCategories, addProduct, editProduct, deleteProduct } = useStore();
  const [editingProduct, setEditingProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [newProd, setNewProd] = useState({ name: '', price: '', category: '', active: true, description: '', stock: 30 });
  const [newCat, setNewCat] = useState('');

  const handleAddProduct = () => {
    if (!newProd.name || !newProd.price || !newProd.category) return;
    const prodData = { ...newProd, price: parseFloat(newProd.price) };
    
    if (editingProduct) {
      editProduct({ ...prodData, id: editingProduct.id });
    } else {
      addProduct({ ...prodData, id: Date.now() });
    }
    
    setIsModalOpen(false);
    setEditingProduct(null);
    setNewProd({ name: '', price: '', category: '', active: true, description: '', stock: 30 });
  };

  const openEditModal = (p) => {
    setEditingProduct(p);
    setNewProd({ ...p, price: p.price.toString() });
    setIsModalOpen(true);
  };

  const handleDeleteProduct = (id) => {
    if(confirm('Deseja excluir este produto?')) {
      deleteProduct(id);
    }
  };

  const toggleProductActive = (p) => {
    editProduct({ ...p, active: !p.active });
  };

  return (
    <div className="space-y-10 max-w-7xl">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tighter italic uppercase">Gerenciar <span className="text-red-600">Itens</span></h2>
          <p className="text-[10px] font-black opacity-30 uppercase tracking-widest mt-2">{products.length} itens no cardápio</p>
        </div>
        <div className="flex gap-4">
          <button onClick={() => setIsCatModalOpen(true)} className="bg-white border-2 border-slate-100 px-6 md:px-8 py-4 md:py-5 rounded-[2rem] font-black text-[10px] uppercase tracking-widest transition-all hover:bg-slate-50 active:scale-95 shadow-sm">Categorias</button>
          <button onClick={() => { setEditingProduct(null); setNewProd({ name: '', price: '', category: '', active: true, description: '', stock: 30 }); setIsModalOpen(true); }} className="bg-slate-900 text-white px-8 md:px-10 py-4 md:py-5 rounded-[2rem] font-black text-[10px] uppercase tracking-widest shadow-2xl active:scale-95 transition-all flex items-center gap-3"><Plus size={18} /> Novo Item</button>
        </div>
      </div>

      <div className="space-y-8">
        {categories.map(cat => {
          const catProducts = products.filter(p => p.category === cat).sort((a,b) => b.price - a.price);
          if (catProducts.length === 0) return null;
          return (
            <div key={cat} className="bg-white rounded-[2.5rem] md:rounded-[4rem] border border-slate-100 overflow-hidden shadow-xl shadow-slate-200/20">
              <div className="bg-slate-50 p-6 md:p-8 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-black text-xl md:text-2xl text-slate-800 italic uppercase">{cat}</h3>
                <span className="text-[10px] font-black opacity-30 uppercase tracking-widest">{catProducts.length} itens</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="text-[10px] uppercase font-black opacity-30 border-b border-slate-100">
                      <th className="px-8 md:px-12 py-8 md:py-10">Produto</th>
                      <th className="px-8 md:px-12 py-8 md:py-10">Preço (R$)</th>
                      <th className="px-8 md:px-12 py-8 md:py-10 text-center">Estoque</th>
                      <th className="px-8 md:px-12 py-8 md:py-10 text-right">Status / Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {catProducts.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-8 md:px-12 py-6 md:py-8">
                          <p className="font-black text-slate-800 italic uppercase">{p.name}</p>
                        </td>
                        <td className="px-8 md:px-12 py-6 md:py-8 font-black text-red-600 text-xl md:text-2xl tracking-tighter italic font-sans">R$ {formatBRL(p.price)}</td>
                        <td className="px-8 md:px-12 py-6 md:py-8 text-center font-black text-slate-800 font-sans text-lg">{p.stock || 0}</td>
                        <td className="px-8 md:px-12 py-6 md:py-8 text-right space-x-2">
                          <button onClick={() => toggleProductActive(p)} className={`p-4 rounded-2xl border-2 transition-all ${p.active ? 'bg-green-50 border-green-200 text-green-600' : 'bg-red-50 border-red-200 text-red-600'}`}>
                            <Power size={18} />
                          </button>
                          <button onClick={() => openEditModal(p)} className="p-4 rounded-2xl border-2 border-slate-100 text-slate-300 hover:border-blue-500 hover:text-blue-500 transition-all">
                            <Edit size={18} />
                          </button>
                          <button onClick={() => handleDeleteProduct(p.id)} className="p-4 rounded-2xl border-2 border-slate-100 text-slate-300 hover:border-red-500 hover:text-red-500 transition-all">
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      {/* Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md animate-fade-in px-4">
          <div className="bg-white w-full max-w-lg p-12 rounded-[4rem] shadow-2xl relative animate-slide-up border border-white/20">
            <button onClick={() => setIsModalOpen(false)} className="absolute right-10 top-10 text-slate-300 hover:text-red-600 transition-all"><X size={32} /></button>
            <h3 className="text-4xl font-black text-slate-800 tracking-tighter italic uppercase mb-10">{editingProduct ? 'Editar Item' : 'Novo Item'}</h3>
            <div className="space-y-6">
              <input className="w-full bg-slate-50 border-2 border-slate-50 p-6 rounded-3xl outline-none focus:border-red-600 font-bold transition-all" placeholder="Nome do Produto" value={newProd.name} onChange={e => setNewProd({...newProd, name: e.target.value})} />
              <div className="relative">
                 <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-slate-300 font-sans">R$</span>
                 <input className="w-full bg-slate-50 border-2 border-slate-50 p-6 pl-14 rounded-3xl outline-none focus:border-red-600 font-black text-2xl font-sans" type="number" placeholder="0,00" value={newProd.price} onChange={e => setNewProd({...newProd, price: e.target.value})} />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase opacity-30 tracking-widest ml-4">Quantidade em Estoque</label>
                <input className="w-full bg-slate-50 border-2 border-slate-50 p-6 rounded-3xl outline-none focus:border-red-600 font-black text-2xl font-sans" type="number" placeholder="30" value={newProd.stock} onChange={e => setNewProd({...newProd, stock: parseInt(e.target.value) || 0})} />
              </div>
              <select className="w-full bg-slate-50 border-2 border-slate-50 p-6 rounded-3xl outline-none focus:border-red-600 font-bold appearance-none cursor-pointer uppercase text-xs tracking-widest" value={newProd.category} onChange={e => setNewProd({...newProd, category: e.target.value})}>
                <option value="" disabled>Escolha a categoria</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <textarea className="w-full bg-slate-50 border-2 border-slate-50 p-6 rounded-3xl outline-none focus:border-red-600 font-bold h-24" placeholder="Descrição (opcional)..." value={newProd.description} onChange={e => setNewProd({...newProd, description: e.target.value})} />
              <button onClick={handleAddProduct} className="w-full bg-slate-900 text-white font-black py-8 rounded-[2.5rem] shadow-2xl active:scale-95 transition-all text-sm uppercase tracking-widest italic">{editingProduct ? 'SALVAR ALTERAÇÕES' : 'CADASTRAR PRODUTO'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {isCatModalOpen && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md animate-fade-in px-4">
          <div className="bg-white w-full max-w-lg p-12 rounded-[4rem] shadow-2xl relative animate-slide-up border border-white/20">
            <button onClick={() => setIsCatModalOpen(false)} className="absolute right-10 top-10 text-slate-300 hover:text-red-600 transition-all"><X size={32} /></button>
            <h3 className="text-4xl font-black text-slate-800 tracking-tighter italic uppercase mb-10">Categorias</h3>
            <div className="space-y-3 mb-10 max-h-[40vh] overflow-y-auto pr-2 no-scrollbar">
              {categories.map(c => (
                <div key={c} className="bg-slate-50 border border-slate-100 p-6 rounded-3xl flex justify-between items-center font-black italic uppercase text-sm group">
                  <span className="group-hover:text-red-600 transition-colors uppercase">{c}</span>
                  <button onClick={() => setCategories(categories.filter(x => x !== c))} className="text-slate-200 hover:text-red-600 transition-all"><Trash2 size={20} /></button>
                </div>
              ))}
            </div>
            <div className="flex gap-4">
              <input className="flex-1 bg-slate-50 border-2 border-slate-50 p-6 rounded-3xl outline-none focus:border-red-600 font-bold uppercase text-xs" placeholder="Nova Categoria..." value={newCat} onChange={e => setNewCat(e.target.value.toUpperCase())} />
              <button onClick={() => { if(newCat) setCategories([...categories, newCat]); setNewCat(''); }} className="bg-slate-900 text-white p-6 rounded-3xl active:scale-90 transition-all shadow-xl hover:bg-black"><Plus size={24}/></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminOrders({ orders }) {
  const { updateOrderStatus, editOrder, products, categories } = useStore();
  const [dateFilter, setDateFilter] = useState(new Date().toLocaleDateString('sv-SE'));
  const [originFilter, setOriginFilter] = useState('');
  const [editingOrder, setEditingOrder] = useState(null);

  const getLogicalDate = (timestamp) => {
    const d = new Date(timestamp);
    if (d.getHours() < 6) {
      d.setDate(d.getDate() - 1);
    }
    return d.toLocaleDateString('sv-SE');
  };

  const filteredOrders = orders.filter(o => {
    const logicalOrderDate = getLogicalDate(o.timestamp);
    const matchesDate = !dateFilter || logicalOrderDate === dateFilter;
    const matchesOrigin = !originFilter || o.origin === originFilter;
    return matchesDate && matchesOrigin && o.status !== 'cancelado';
  });

  const activeOrders = filteredOrders.filter(o => o.status === 'aberto');
  const finishedOrders = filteredOrders.filter(o => o.status === 'finalizado');

  const OrderCard = ({ o }) => (
    <div key={o.id} className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-slate-100 flex flex-col gap-4 shadow-xl shadow-slate-200/20 transition-all hover:scale-[1.01] relative overflow-hidden group">
      <div className={`absolute left-0 top-0 w-2 h-full ${o.status === 'finalizado' ? 'bg-green-500' : 'bg-red-500'}`} />
      
      <div className="flex justify-between items-start">
        <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-black italic border uppercase tracking-tighter shrink-0 text-white shadow-lg
          ${o.origin === 'Mesa' ? 'bg-red-600 border-red-500 shadow-red-600/20' : 
            o.origin === 'Online' ? 'bg-blue-600 border-blue-500 shadow-blue-600/20' : 
            'bg-orange-500 border-orange-400 shadow-orange-500/20'}`}>
          <span className="text-[6px] opacity-80 leading-none mb-1">{o.origin}</span>
          <span className="text-sm leading-none">{o.origin === 'Mesa' ? o.tableId : '#'}</span>
        </div>
        <div className="text-right">
          <p className="text-[8px] font-black uppercase opacity-20 tracking-widest">{new Date(o.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
          <span className="text-xl font-black text-slate-900 tracking-tighter italic font-sans">R$ {o.total.toFixed(2)}</span>
        </div>
      </div>

      {o.status === 'aberto' ? (
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button 
            onClick={() => updateOrderStatus(o.id, 'finalizado')}
            className="col-span-2 py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest transition-all shadow-lg active:scale-95 bg-green-600 text-white shadow-green-600/20"
          >
            FINALIZAR PEDIDO
          </button>
          <button 
            onClick={() => setEditingOrder(o)}
            className="py-3 rounded-2xl font-black text-[9px] uppercase tracking-widest transition-all bg-slate-100 text-slate-600 hover:bg-slate-200"
          >
            EDITAR
          </button>
          <button 
            onClick={() => { if(confirm('Cancelar este pedido? Ele não aparecerá no dashboard.')) updateOrderStatus(o.id, 'cancelado'); }}
            className="py-3 rounded-2xl font-black text-[9px] uppercase tracking-widest transition-all bg-red-50 text-red-600 hover:bg-red-100"
          >
            CANCELAR
          </button>
        </div>
      ) : (
        <button 
          onClick={() => updateOrderStatus(o.id, 'aberto')}
          className="w-full py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest transition-all shadow-lg active:scale-95 mb-4 bg-red-600 text-white shadow-red-600/20"
        >
          REABRIR PEDIDO
        </button>
      )}

      <div className="flex-1">
        <h4 className="font-black text-slate-800 text-sm italic uppercase mb-2">{(o.items || []).map(i => `${i.qty}x ${i.name}`).join(', ')}</h4>
        
        {o.origin === 'Online' && o.customerData && (
          <div className="bg-slate-50 p-4 rounded-2xl space-y-2 mb-3 border border-slate-100">
            <div className="flex items-center gap-2">
              <User size={12} className="text-red-500" />
              <span className="font-black text-[10px] uppercase italic">{o.customerData.name}</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin size={12} className="text-slate-400" />
              <span className="text-[8px] font-bold opacity-60 break-all">{o.customerData.address}</span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 mt-2">
           <span className={`text-[7px] font-black px-2 py-1 rounded-full uppercase tracking-widest ${o.status === 'finalizado' ? 'bg-green-500 text-white' : 'bg-slate-900 text-white'}`}>{o.status === 'aberto' ? 'Andamento' : 'Entregue'}</span>
           {o.origin === 'Online' && (o.customerData?.payment) && (
             <span className="text-[7px] font-black px-2 py-1 bg-green-100 text-green-600 rounded-full uppercase tracking-widest italic flex items-center gap-1">
               <CheckCircle size={8} /> {o.customerData.payment}
             </span>
           )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-10 max-w-7xl">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <h2 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tighter italic uppercase">Gerenciar <span className="text-red-600">Pedidos</span></h2>
            <p className="text-[10px] font-black opacity-30 uppercase tracking-widest mt-2">{filteredOrders.length} pedidos hoje</p>
          </div>
          <div className="flex items-center gap-4 bg-white p-3 rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50">
            <Calendar size={18} className="text-slate-300 ml-2" />
            <input 
              type="date" 
              className="bg-transparent font-black uppercase text-[10px] tracking-widest outline-none cursor-pointer" 
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
          {['Online', 'Mesa', 'Balcão'].map(filter => (
            <button 
              key={filter}
              onClick={() => setOriginFilter(filter)}
              className={`px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all border-2 whitespace-nowrap
                ${originFilter === filter ? 'bg-slate-900 border-slate-900 text-white shadow-xl' : 'bg-white border-slate-100 text-slate-400 opacity-60'}`}
            >
              {filter}
            </button>
          ))}
          <button onClick={() => setOriginFilter('')} className={`px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest border-2 ${originFilter === '' ? 'bg-slate-900 border-slate-900 text-white' : 'bg-white border-slate-100 text-slate-400'}`}>Todos</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Column 1: In Progress */}
        <div className="space-y-6">
          <div className="flex items-center gap-4 mb-8">
             <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-red-600/20"><Clock size={20} /></div>
             <h3 className="text-xl font-black italic uppercase tracking-tighter">Em <span className="text-red-600">Andamento</span> ({activeOrders.length})</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeOrders.map(o => <OrderCard o={o} />)}
            {activeOrders.length === 0 && <div className="col-span-full py-20 text-center opacity-20 font-black uppercase italic text-[10px]">Nenhum pedido em produção</div>}
          </div>
        </div>

        {/* Column 2: Finished */}
        <div className="space-y-6">
          <div className="flex items-center gap-4 mb-8">
             <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-green-600/20"><CheckCircle size={20} /></div>
             <h3 className="text-xl font-black italic uppercase tracking-tighter">Pedidos <span className="text-green-600">Entregues</span> ({finishedOrders.length})</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {finishedOrders.slice(0, 20).map(o => <OrderCard o={o} />)}
            {finishedOrders.length === 0 && <div className="col-span-full py-20 text-center opacity-20 font-black uppercase italic text-[10px]">Nenhum pedido finalizado</div>}
          </div>
        </div>
      </div>
      
      {editingOrder && (
        <EditOrderModal 
          order={editingOrder} 
          onClose={() => setEditingOrder(null)} 
        />
      )}
    </div>
  );
}

function EditOrderModal({ order, onClose }) {
  const { products, categories, editOrder } = useStore();
  const [cart, setCart] = useState(order.items || []);
  const [selectedCategory, setSelectedCategory] = useState(categories[0]);

  const total = cart.reduce((acc, curr) => acc + (curr.price * curr.qty), 0);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === productId);
      if (!existing) return prev;
      if (existing.qty > 1) {
        return prev.map(item => item.id === productId ? { ...item, qty: item.qty - 1 } : item);
      }
      return prev.filter(item => item.id !== productId);
    });
  };

  const handleSave = () => {
    if (cart.length === 0) {
      if (confirm('Deseja cancelar este pedido?')) {
        updateOrderStatus(order.id, 'cancelado');
        onClose();
      }
      return;
    }
    editOrder({ ...order, items: cart, total });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-white w-full max-w-4xl h-[85vh] rounded-[3rem] flex flex-col overflow-hidden shadow-2xl border border-white/20">
        <div className="p-6 md:p-10 border-b border-slate-100 flex justify-between items-center shrink-0">
          <h2 className="text-2xl md:text-4xl font-black italic uppercase tracking-tighter">Editar Pedido #{order.tableId}</h2>
          <button onClick={onClose} className="p-4 bg-slate-50 rounded-2xl hover:bg-red-50 hover:text-red-600 transition-colors"><X size={24} /></button>
        </div>
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
           <div className="flex-1 p-6 md:p-10 overflow-y-auto no-scrollbar border-r border-slate-100 bg-white">
              <div className="flex gap-2 overflow-x-auto pb-4 mb-8 border-b border-slate-100 no-scrollbar">
                {categories.map(c => (
                  <button 
                    key={c} onClick={() => setSelectedCategory(c)}
                    className={`px-6 py-3 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all border-2 ${selectedCategory === c ? 'bg-red-600 border-red-600 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400 hover:border-red-200'}`}
                  >{c}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                 {products.filter(p => p.category === selectedCategory && p.active).map(p => (
                   <button key={p.id} onClick={() => addToCart(p)} className="p-4 md:p-6 bg-slate-50 rounded-2xl md:rounded-[2rem] text-left hover:bg-slate-100 transition-colors flex flex-col justify-between items-start gap-4 h-32 md:h-40 group hover:border-red-500 border-2 border-transparent">
                     <p className="font-black text-xs md:text-sm uppercase italic text-slate-800 line-clamp-2">{p.name}</p>
                     <div className="flex justify-between items-end w-full">
                       <p className="text-slate-400 group-hover:text-red-600 font-black font-sans md:text-xl transition-colors">R$ {p.price.toFixed(2)}</p>
                       <div className="w-8 h-8 md:w-10 md:h-10 bg-white rounded-lg md:rounded-2xl flex items-center justify-center shadow-sm group-hover:bg-red-600 group-hover:text-white transition-all">
                         <Plus size={16} />
                       </div>
                     </div>
                   </button>
                 ))}
              </div>
           </div>
           <div className="w-full md:w-[400px] bg-slate-50 border-t-4 border-red-600 md:border-t-0 p-6 md:p-10 flex flex-col shrink-0 min-h-[40vh]">
              <h3 className="font-black uppercase tracking-widest text-[10px] md:text-xs mb-6 opacity-30 flex items-center gap-2"><ShoppingBag size={16} /> Itens do Pedido</h3>
              <div className="flex-1 overflow-y-auto space-y-3 no-scrollbar pr-2">
                {cart.map(item => (
                  <div key={item.id} className="bg-white p-4 rounded-[1.5rem] shadow-sm flex items-center justify-between border border-slate-100">
                     <div className="flex-1 pr-4 overflow-hidden">
                       <p className="font-black text-[10px] md:text-xs uppercase italic truncate text-slate-800">{item.name}</p>
                       <p className="text-slate-400 font-black font-sans text-[10px] md:text-xs mt-1">R$ {item.price.toFixed(2)}</p>
                     </div>
                     <div className="flex items-center gap-3 md:gap-4 bg-slate-50 p-2 rounded-2xl">
                       <button onClick={() => removeFromCart(item.id)} className="w-8 h-8 md:w-10 md:h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 hover:text-red-600 shadow-sm"><Minus size={14} /></button>
                       <span className="font-black text-sm md:text-lg w-4 text-center font-sans">{item.qty}</span>
                       <button onClick={() => addToCart(item)} className="w-8 h-8 md:w-10 md:h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 hover:text-red-600 shadow-sm"><Plus size={14} /></button>
                     </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t border-slate-200">
                <div className="flex justify-between items-end mb-6 px-2">
                  <span className="text-[10px] md:text-xs font-black uppercase opacity-30 tracking-widest">Total Parcial</span>
                  <span className="text-3xl md:text-4xl font-black italic text-slate-900 tracking-tighter font-sans">R$ {total.toFixed(2)}</span>
                </div>
                <button onClick={handleSave} className="w-full py-5 md:py-6 bg-slate-900 text-white rounded-full font-black text-[10px] md:text-xs uppercase tracking-widest shadow-xl hover:bg-black transition-colors active:scale-95">
                  SALVAR ALTERAÇÕES
                </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function AdminTeam({ team, setTeam, tables }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [userForm, setUserForm] = useState({ name: '', login: '', password: '', role: 'Garçom', active: true, assignedTables: 'todas' });

  const handleOpenCreate = () => {
    setEditingMember(null);
    setUserForm({ name: '', login: '', password: '', role: 'Garçom', active: true, assignedTables: 'todas' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (member) => {
    setEditingMember(member);
    setUserForm({ ...member });
    setIsModalOpen(true);
  };

  const handleSaveUser = () => {
    if(!userForm.name || !userForm.login || !userForm.password) return;
    if (editingMember) {
      setTeam(team.map(u => u.id === editingMember.id ? { ...userForm } : u));
    } else {
      setTeam([...team, { ...userForm, id: Date.now() }]);
    }
    setIsModalOpen(false);
  };

  const toggleTable = (tableId) => {
    let current = userForm.assignedTables === 'todas' 
      ? tables.map(t => t.id.toString()).join(',') 
      : userForm.assignedTables;
    
    let list = current ? current.split(',') : [];
    if (list.includes(tableId.toString())) {
      list = list.filter(id => id !== tableId.toString());
    } else {
      list.push(tableId.toString());
    }
    
    setUserForm({ ...userForm, assignedTables: list.length === tables.length ? 'todas' : list.join(',') });
  };

  return (
    <div className="space-y-10 max-w-7xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tighter italic uppercase">Equipe <span className="text-red-600">&</span> Staff</h2>
          <p className="text-[10px] font-black opacity-30 uppercase tracking-widest mt-2">{team.length} membros ativos</p>
        </div>
        <button onClick={handleOpenCreate} className="bg-slate-900 text-white px-8 md:px-10 py-4 md:py-5 rounded-[2rem] font-black text-[10px] uppercase tracking-widest shadow-2xl active:scale-95 transition-all flex items-center gap-3"><Plus size={18} /> Novo Membro</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {team.filter(w => w.login !== 'admin').map(w => (
          <div key={w.id} className="bg-white p-8 md:p-10 rounded-[3rem] md:rounded-[4rem] border border-slate-100 shadow-xl shadow-slate-200/10 transition-all hover:shadow-2xl relative overflow-hidden group">
             <div className="flex items-start justify-between mb-8">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] md:rounded-[2rem] flex items-center justify-center font-black text-2xl md:text-3xl text-slate-200 italic transition-all group-hover:border-red-600 group-hover:text-red-600 uppercase">{w.name[0]}</div>
                <div className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest ${w.active ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>{w.active ? 'Ativo' : 'Off'}</div>
             </div>
             <div>
                <h3 className="text-2xl font-black text-slate-800 italic uppercase tracking-tighter">{w.name}</h3>
                <p className="text-[10px] font-black opacity-30 uppercase tracking-[0.2em] mt-1 mb-6">{w.role}</p>
                <div className="space-y-2">
                   <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl md:rounded-3xl border border-slate-100">
                      <Shield size={14} className="opacity-20" />
                      <span className="text-[10px] font-black opacity-40 uppercase tracking-widest">Login: {w.login}</span>
                   </div>
                   <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl md:rounded-3xl border border-slate-100 text-[10px] font-black uppercase tracking-widest">
                      <LayoutGrid size={14} className="opacity-20" /> Mesas: {w.assignedTables === 'todas' ? 'Todas' : w.assignedTables}
                   </div>
                </div>
             </div>
             <div className="mt-8 flex gap-3">
                <button onClick={() => handleOpenEdit(w)} className="flex-1 bg-white border-2 border-slate-100 py-4 rounded-xl md:rounded-2xl text-[10px] font-black uppercase tracking-widest hover:border-red-600 hover:text-red-600 transition-all">Editar</button>
                <button onClick={() => setTeam(team.map(x => x.id === w.id ? {...x, active: !x.active} : x))} className={`w-14 rounded-xl md:rounded-2xl border-2 flex items-center justify-center transition-all ${w.active ? 'bg-slate-50 border-slate-100 text-slate-300' : 'bg-green-500 border-green-500 text-white shadow-lg shadow-green-500/30'}`}><Power size={18} /></button>
             </div>
          </div>
        ))}
      </div>

       {isModalOpen && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md animate-fade-in px-4">
          <div className="bg-white w-full max-w-2xl p-12 rounded-[4rem] shadow-2xl relative animate-slide-up border border-white/20 max-h-[90vh] overflow-y-auto no-scrollbar">
            <button onClick={() => setIsModalOpen(false)} className="absolute right-10 top-10 text-slate-300 hover:text-red-600 transition-all"><X size={32} /></button>
            <h3 className="text-4xl font-black text-slate-800 tracking-tighter italic uppercase mb-10">{editingMember ? 'Editar Membro' : 'Novo Membro'}</h3>
            <div className="space-y-8">
              <div className="space-y-4">
                 <label className="text-[10px] font-black uppercase opacity-20 tracking-widest block px-2">Identificação</label>
                 <input className="w-full bg-slate-50 border-2 border-slate-50 p-6 rounded-3xl outline-none focus:border-red-600 font-bold" placeholder="Nome Completo" autoComplete="off" value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} />
                 <div className="grid grid-cols-2 gap-4">
                    <input className="w-full bg-slate-50 border-2 border-slate-50 p-6 rounded-3xl outline-none focus:border-red-600 font-bold" placeholder="Usuário" autoComplete="off" value={userForm.login} onChange={e => setUserForm({...userForm, login: e.target.value})} />
                    <input className="w-full bg-slate-50 border-2 border-slate-50 p-6 rounded-3xl outline-none focus:border-red-600 font-bold" type="password" placeholder="Senha" autoComplete="off" value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} />
                 </div>
              </div>

              <div className="space-y-4">
                 <label className="text-[10px] font-black uppercase opacity-20 tracking-widest block px-2">Função</label>
                 <select className="w-full bg-slate-50 border-2 border-slate-50 p-6 rounded-3xl outline-none focus:border-red-600 font-bold uppercase text-xs tracking-widest appearance-none cursor-pointer" value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})}>
                    <option value="Garçom">Garçom</option>
                    <option value="Balconista">Balconista</option>
                    <option value="Gestor">Gestor</option>
                 </select>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center px-2">
                   <label className="text-[10px] font-black uppercase opacity-20 tracking-widest block">Mesas Atendidas</label>
                   <button 
                    onClick={() => setUserForm({ ...userForm, assignedTables: userForm.assignedTables === 'todas' ? '' : 'todas' })}
                    className={`px-4 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${userForm.assignedTables === 'todas' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-400'}`}
                   >
                     Selecionar Todas
                   </button>
                </div>
                
                <div className="grid grid-cols-4 md:grid-cols-6 gap-2 max-h-48 overflow-y-auto p-4 bg-slate-50 rounded-[2.5rem] border-2 border-slate-50 no-scrollbar">
                  {[...tables, {id: 'Balcão', name: 'Balcão'}, {id: 'Online', name: 'Online'}].map(t => {
                    const isSelected = userForm.assignedTables === 'todas' || userForm.assignedTables.split(',').includes(t.id.toString());
                    return (
                      <button 
                        key={t.id}
                        onClick={() => toggleTable(t.id)}
                        className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-1 border-2 transition-all active:scale-95 group
                          ${isSelected ? 'bg-red-600 border-red-600 text-white shadow-lg' : 'bg-white border-transparent text-slate-300 opacity-60'}
                        `}
                      >
                        <span className="text-[8px] font-black uppercase group-hover:scale-110 transition-transform">{t.name}</span>
                        {isSelected && <Check size={10} className="animate-in zoom-in" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button onClick={handleSaveUser} className="w-full bg-slate-900 text-white font-black py-8 rounded-[2.5rem] shadow-2xl active:scale-95 transition-all text-sm uppercase tracking-widest italic">{editingMember ? 'SALVAR ALTERAÇÕES' : 'CONTRATAR COLABORADOR'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminTables({ tables, setTables }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTable, setNewTable] = useState({ name: '' });

  const handleAddTable = () => {
    if(!newTable.name) return;
    setTables([...tables, { id: tables.length > 0 ? Math.max(...tables.map(t => t.id)) + 1 : 1, name: newTable.name }]);
    setIsModalOpen(false);
    setNewTable({ name: '' });
  };

  return (
    <div className="space-y-10 max-w-7xl">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tighter italic uppercase">Gestão <span className="text-red-600">de Mesas</span></h2>
          <p className="text-[10px] font-black opacity-30 uppercase tracking-widest mt-2">{tables.length} mesas cadastradas</p>
        </div>
        <div className="flex gap-4">
           <button onClick={() => { if(confirm('Gerar automaticamente Mesas 1 a 20?')) setTables(Array.from({length: 20}, (_,i) => ({id: i+1, name: `Mesa ${i+1}`}))) }} className="bg-white border-2 border-slate-100 px-6 md:px-8 py-4 md:py-5 rounded-[2rem] font-black text-[10px] uppercase tracking-widest transition-all hover:bg-slate-50 active:scale-95 shadow-sm">Gerar 1-20</button>
           <button onClick={() => setIsModalOpen(true)} className="bg-slate-900 text-white px-8 md:px-10 py-4 md:py-5 rounded-[2rem] font-black text-[10px] uppercase tracking-widest shadow-2xl active:scale-95 transition-all flex items-center gap-3"><Plus size={18} /> Nova Mesa</button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
        {tables.map(t => (
          <div key={t.id} className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-4 group transition-all hover:border-red-500 hover:shadow-xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-16 h-16 bg-red-600 rounded-full -mr-8 -mt-8 opacity-5" />
             <span className="text-[10px] font-black uppercase opacity-20 tracking-widest">Mesa</span>
             <h4 className="text-2xl md:text-3xl font-black text-slate-800 italic uppercase tracking-tighter">{t.name || t.id}</h4>
             <button onClick={() => setTables(tables.filter(x => x.id !== t.id))} className="text-slate-200 hover:text-red-600 transition-colors"><Trash2 size={18}/></button>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md animate-fade-in px-4">
          <div className="bg-white w-full max-w-lg p-12 rounded-[4rem] shadow-2xl relative animate-slide-up border border-white/20">
            <button onClick={() => setIsModalOpen(false)} className="absolute right-10 top-10 text-slate-300 hover:text-red-600 transition-all"><X size={32} /></button>
            <h3 className="text-4xl font-black text-slate-800 tracking-tighter italic uppercase mb-10">Nova Mesa</h3>
            <div className="space-y-6">
              <input className="w-full bg-slate-50 border-2 border-slate-50 p-6 rounded-3xl outline-none focus:border-red-600 font-bold" placeholder="Nome da Mesa (Ex: Mesa 21)" value={newTable.name} onChange={e => setNewTable({ name: e.target.value })} />
              <button onClick={handleAddTable} className="w-full bg-slate-900 text-white font-black py-8 rounded-[2.5rem] shadow-2xl active:scale-95 transition-all text-sm uppercase tracking-widest italic">CADASTRAR MESA</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminSchedule({ schedule, setSchedule }) {
  return (
    <div className="space-y-10 max-w-5xl">
      <div>
        <h2 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tighter italic uppercase">Horá<span className="text-red-600">rios</span></h2>
        <p className="text-[10px] font-black opacity-30 uppercase tracking-[0.2em] mt-2">Configuração semanal automática</p>
      </div>

      <div className="bg-white rounded-[2.5rem] md:rounded-[4rem] border border-slate-100 shadow-xl shadow-slate-200/30 p-6 md:p-10 space-y-4">
        {['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'].map((day) => {
          const config = schedule[day];
          if (!config) return null;
          return (
            <div key={day} className={`flex items-center justify-between p-4 md:p-6 rounded-2xl md:rounded-3xl transition-all ${config.active ? 'bg-slate-50 border border-slate-100' : 'bg-white border-2 border-slate-50 opacity-30 shadow-inner grayscale'}`}>
            <div className="flex items-center gap-4 md:gap-6">
              <button 
                onClick={() => setSchedule({...schedule, [day]: {...config, active: !config.active}})}
                className={`w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl flex items-center justify-center transition-all ${config.active ? 'bg-green-500 text-white shadow-lg' : 'bg-slate-200 text-slate-400'}`}
              >
                 <Power size={20} />
              </button>
              <div>
                 <h4 className="font-black text-base md:text-lg italic uppercase tracking-tighter text-slate-800">{day}</h4>
                 <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">{config.active ? 'Loja Operante' : 'Pausado'}</p>
              </div>
            </div>

            {config.active && (
              <div className="flex items-center gap-4 md:gap-10">
                 <div className="space-y-1">
                   <span className="text-[8px] font-black uppercase opacity-20 block text-center">Abre</span>
                   <input type="time" className="bg-white border-2 border-slate-200 px-3 md:px-4 py-2 rounded-xl font-bold font-sans outline-none focus:border-red-500 transition-all shadow-sm text-xs md:text-base" value={config.open} onChange={e => setSchedule({...schedule, [day]: {...config, open: e.target.value}})} />
                 </div>
                 <div className="w-4 h-0.5 bg-slate-200 hidden sm:block" />
                 <div className="space-y-1">
                   <span className="text-[8px] font-black uppercase opacity-20 block text-center">Fecha</span>
                   <input type="time" className="bg-white border-2 border-slate-200 px-3 md:px-4 py-2 rounded-xl font-bold font-sans outline-none focus:border-red-500 transition-all shadow-sm text-xs md:text-base" value={config.close} onChange={e => setSchedule({...schedule, [day]: {...config, close: e.target.value}})} />
                 </div>
              </div>
            )}
          </div>
          );
        })}
        
        <div className="pt-10">
           <button 
             onClick={() => setSchedule(schedule)}
             className="w-full bg-slate-900 text-white font-black py-6 md:py-7 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl active:scale-95 transition-all text-[10px] md:text-xs uppercase tracking-[0.2em] italic flex items-center justify-center gap-4"
           >
              <Save size={20} /> Salvar Alterações
           </button>
        </div>
      </div>
    </div>
  );
}

function AdminConfig() {
  const { pixConfig, updatePixConfig, setPixConfig, contactConfig, updateContactConfig, setContactConfig, orderMethods, updateOrderMethods, setOrderMethods, deliveryFees, setDeliveryFees, updateDeliveryFees } = useStore();
  const [newBairro, setNewBairro] = useState('');
  const [newFee, setNewFee] = useState('');
  const handleQRUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPixConfig({ ...pixConfig, qrCode: reader.result });
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-10 max-w-2xl">
      <div>
        <h2 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tighter italic uppercase">Gerenci<span className="text-red-600">amento</span></h2>
        <p className="text-[10px] font-black opacity-30 uppercase tracking-widest mt-2">Dados vitais do estabelecimento</p>
      </div>
      
      <section className="bg-white p-8 md:p-12 rounded-[3rem] md:rounded-[4rem] border-2 border-slate-100 shadow-2xl shadow-slate-200/50 space-y-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-slate-900 rounded-full -mr-24 -mt-24 blur-3xl opacity-5" />
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-14 h-14 md:w-16 md:h-16 bg-red-600 rounded-[1.5rem] md:rounded-[2rem] flex items-center justify-center text-white shadow-xl"><Users size={28} /></div>
          <h3 className="text-xl md:text-2xl font-black text-slate-800 uppercase tracking-tighter italic">Contatos & Redes</h3>
        </div>
        
        <div className="space-y-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase opacity-20 tracking-[0.3em] block pl-2">Telefone (DDD + Núm)</label>
              <input 
                className="w-full bg-slate-50 border-2 border-slate-100 p-5 rounded-2xl outline-none focus:border-red-600 font-bold" 
                placeholder="Ex: 84999999999" 
                maxLength={11}
                value={contactConfig.phone} 
                onChange={e => setContactConfig({ ...contactConfig, phone: e.target.value.replace(/\D/g, '').slice(0, 11) })} 
              />
              <p className="text-[8px] font-bold opacity-30 mt-1 ml-2 uppercase italic">Apenas números (máx 11)</p>
            </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase opacity-20 tracking-[0.3em] block pl-2">Instagram (User ou Link)</label>
                <input 
                  className="w-full bg-slate-50 border-2 border-slate-100 p-5 rounded-2xl outline-none focus:border-red-600 font-bold" 
                  placeholder="Ex: espetinho_nordestino_380 ou https://instagram.com/..." 
                  value={contactConfig.instagram} 
                  onChange={e => setContactConfig({ ...contactConfig, instagram: e.target.value })} 
                />
              </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase opacity-20 tracking-[0.3em] block pl-2">Localização (Link Google Maps)</label>
            <textarea 
              className="w-full bg-slate-50 border-2 border-slate-100 p-5 rounded-2xl outline-none focus:border-red-600 font-bold h-24" 
              placeholder="Cole aqui o link do Google Maps para o cliente clicar..." 
              value={contactConfig.address} 
              onChange={e => setContactConfig({ ...contactConfig, address: e.target.value })} 
            />
            <p className="text-[8px] font-bold opacity-30 mt-1 ml-2 uppercase italic">O cliente será direcionado para este link ao clicar no endereço</p>
          </div>

          <button 
            onClick={() => updateContactConfig(contactConfig)}
            className="w-full bg-slate-900 text-white font-black py-6 md:py-8 rounded-[2rem] shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-4 text-xs md:text-sm uppercase tracking-widest italic group overflow-hidden relative"
          >
            <div className="absolute inset-0 bg-green-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            <Save size={24} className="relative z-10" /> <span className="relative z-10">SALVAR CONTATOS</span>
          </button>
        </div>
      </section>

      <section className="bg-white p-8 md:p-12 rounded-[3rem] md:rounded-[4rem] border-2 border-slate-100 shadow-2xl shadow-slate-200/50 space-y-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600 rounded-full -mr-24 -mt-24 blur-3xl opacity-5" />
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-14 h-14 md:w-16 md:h-16 bg-red-600 rounded-[1.5rem] md:rounded-[2rem] flex items-center justify-center text-white shadow-xl"><Truck size={28} /></div>
          <h3 className="text-xl md:text-2xl font-black text-slate-800 uppercase tracking-tighter italic">Opções de Entrega</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
          <button 
            onClick={() => updateOrderMethods({ ...orderMethods, delivery: !orderMethods.delivery })}
            className={`p-8 rounded-[2.5rem] border-2 transition-all flex flex-col gap-4 ${orderMethods.delivery ? 'bg-green-50 border-green-200 text-green-600' : 'bg-slate-50 border-slate-100 text-slate-300'}`}
          >
            <div className="flex justify-between items-center w-full">
              <Truck size={32} />
              <div className={`w-12 h-6 rounded-full relative transition-all ${orderMethods.delivery ? 'bg-green-500' : 'bg-slate-200'}`}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${orderMethods.delivery ? 'left-7' : 'left-1'}`} />
              </div>
            </div>
            <div className="text-left">
              <p className="font-black italic uppercase text-lg">Entrega</p>
              <p className="text-[10px] font-bold opacity-60 uppercase">{orderMethods.delivery ? 'Ativado' : 'Desativado'}</p>
            </div>
          </button>

          <button 
            onClick={() => updateOrderMethods({ ...orderMethods, pickup: !orderMethods.pickup })}
            className={`p-8 rounded-[2.5rem] border-2 transition-all flex flex-col gap-4 ${orderMethods.pickup ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-slate-50 border-slate-100 text-slate-300'}`}
          >
            <div className="flex justify-between items-center w-full">
              <Home size={32} />
              <div className={`w-12 h-6 rounded-full relative transition-all ${orderMethods.pickup ? 'bg-blue-500' : 'bg-slate-200'}`}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${orderMethods.pickup ? 'left-7' : 'left-1'}`} />
              </div>
            </div>
            <div className="text-left">
              <p className="font-black italic uppercase text-lg">Retirada</p>
              <p className="text-[10px] font-bold opacity-60 uppercase">{orderMethods.pickup ? 'Ativado' : 'Desativado'}</p>
            </div>
          </button>
        </div>
      </section>

      <section className="bg-white p-8 md:p-12 rounded-[3rem] md:rounded-[4rem] border-2 border-slate-100 shadow-2xl shadow-slate-200/50 space-y-10 relative overflow-hidden">
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-14 h-14 md:w-16 md:h-16 bg-red-600 rounded-[1.5rem] md:rounded-[2rem] flex items-center justify-center text-white shadow-xl"><MapPin size={28} /></div>
          <h3 className="text-xl md:text-2xl font-black text-slate-800 uppercase tracking-tighter italic">Taxas de Entrega / Bairros</h3>
        </div>
        
        <div className="space-y-4 relative z-10">
          {(deliveryFees || []).map((df, i) => (
            <div key={i} className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <span className="font-black italic uppercase text-slate-800 text-sm">{df.name}</span>
              <div className="flex items-center gap-4">
                <span className="font-black text-red-600">R$ {df.fee.toFixed(2)}</span>
                <button 
                  onClick={() => setDeliveryFees((deliveryFees || []).filter((_, index) => index !== i))}
                  className="text-slate-300 hover:text-red-600"
                ><Trash2 size={18}/></button>
              </div>
            </div>
          ))}
          <div className="flex flex-col md:flex-row gap-2 pt-4">
            <input 
              className="flex-1 bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-red-600 font-bold uppercase text-xs" 
              placeholder="Nome do Bairro (Ex: Centro)" 
              value={newBairro} 
              onChange={e => setNewBairro(e.target.value)} 
            />
            <div className="flex gap-2">
              <input 
                className="w-24 bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-red-600 font-bold text-center text-xs" 
                placeholder="R$ 0,00" 
                type="number"
                value={newFee} 
                onChange={e => setNewFee(e.target.value)} 
              />
              <button 
                onClick={() => {
                  if(newBairro && newFee) {
                    setDeliveryFees([...(deliveryFees || []), { name: newBairro, fee: parseFloat(newFee) }]);
                    setNewBairro('');
                    setNewFee('');
                  }
                }} 
                className="bg-slate-900 text-white p-4 rounded-2xl active:scale-95 transition-all shadow-xl hover:bg-black"
              ><Plus size={20}/></button>
            </div>
          </div>
          <button 
            onClick={() => updateDeliveryFees(deliveryFees)}
            className="w-full bg-slate-900 text-white font-black py-6 mt-4 rounded-2xl shadow-xl active:scale-95 transition-all text-xs uppercase tracking-widest italic hover:bg-green-600 flex items-center justify-center gap-2"
          >
            <Save size={18} /> SALVAR TAXAS DE ENTREGA
          </button>
        </div>
      </section>

      <section className="bg-white p-8 md:p-12 rounded-[3rem] md:rounded-[4rem] border-2 border-slate-100 shadow-2xl shadow-slate-200/50 space-y-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-red-600 rounded-full -mr-24 -mt-24 blur-3xl opacity-5" />
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-14 h-14 md:w-16 md:h-16 bg-slate-900 rounded-[1.5rem] md:rounded-[2rem] flex items-center justify-center text-white shadow-xl"><Smartphone size={28} /></div>
          <h3 className="text-xl md:text-2xl font-black text-slate-800 uppercase tracking-tighter italic">Pagamento PIX</h3>
        </div>
        
        <div className="space-y-8 relative z-10">
          <div>
            <label className="text-[10px] font-black uppercase opacity-20 tracking-[0.3em] block mb-3 pl-2">Chave PIX Oficial</label>
            <input 
              className="w-full bg-slate-50 border-2 border-slate-100 p-5 md:p-6 rounded-2xl md:rounded-[2rem] outline-none focus:border-red-600 font-bold transition-all shadow-inner italic" 
              placeholder="Ex: seu@email.com ou CNPJ..." 
              value={pixConfig.key} 
              onChange={e => setPixConfig({ ...pixConfig, key: e.target.value })} 
            />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase opacity-20 tracking-[0.3em] block mb-6 pl-2">Upload do QR Code (Base64)</label>
            <div className="flex flex-col sm:flex-row gap-8 items-center">
              {pixConfig.qrCode ? (
                <div className="relative group">
                  <div className="bg-white p-4 rounded-[2rem] md:rounded-[2.5rem] shadow-xl border border-slate-100">
                    <img src={pixConfig.qrCode} className="w-40 h-40 md:w-44 md:h-44 rounded-2xl md:rounded-3xl object-cover" />
                  </div>
                  <button onClick={() => setPixConfig({...pixConfig, qrCode: ''})} className="absolute -top-3 -right-3 bg-red-600 text-white w-10 h-10 rounded-full shadow-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:scale-110 border-4 border-white"><X size={20}/></button>
                </div>
              ) : (
                <label className="w-40 h-40 md:w-44 md:h-44 rounded-[3rem] md:rounded-[3.5rem] bg-slate-50 border-4 border-dashed border-slate-100 flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-white hover:border-red-600 transition-all group shadow-inner">
                  <Upload className="text-slate-200 group-hover:text-red-600 transition-all scale-125" />
                  <span className="text-[8px] font-black opacity-30 uppercase tracking-[0.1em]">Selecionar Imagem</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleQRUpload} />
                </label>
              )}
              <div className="flex-1 text-center sm:text-left">
                <p className="text-[10px] font-bold opacity-30 leading-relaxed italic uppercase tracking-tighter">O QR Code aparecerá automaticamente para o garçom durante o fechamento de mesas.</p>
              </div>
            </div>
          </div>

          <button 
            onClick={() => updatePixConfig(pixConfig)}
            className="w-full bg-slate-900 text-white font-black py-6 md:py-8 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-4 text-xs md:text-sm uppercase tracking-widest italic group overflow-hidden relative"
          >
            <div className="absolute inset-0 bg-green-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            <Save size={24} className="relative z-10" /> <span className="relative z-10">GRAVAR DADOS NO SISTEMA</span>
          </button>
        </div>
      </section>
    </div>
  );
}
