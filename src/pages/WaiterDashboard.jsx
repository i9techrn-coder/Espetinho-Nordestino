import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, Users, Plus, X, Search, ChevronRight, 
  Banknote, Smartphone, CreditCard, Receipt, CheckCircle2, Minus, LogOut, Send, Camera, Copy, RefreshCw
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { toBlob, toPng } from 'html-to-image';

export default function WaiterDashboard() {
  const { orders, addOrder, closeOrder, pixConfig, products, categories, tables, team, currentUser, logout, refreshData } = useStore();
  const [selectedTable, setSelectedTable] = useState(null);
  const [checkoutOrder, setCheckoutOrder] = useState(null);
  const [receiptToView, setReceiptToView] = useState(null);
  const [activeTab, setActiveTab] = useState('mesas');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onFocus = () => refreshData();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refreshData]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshData();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const specialTables = [
    { id: 'Balcão', name: 'Balcão', type: 'special' },
    { id: 'Online', name: 'Online', type: 'special' }
  ];

  const getTableOrder = (id) => {
    return orders.find(o => o.tableId?.toString() === id?.toString() && o.status === 'aberto');
  };

  const isGestor = currentUser?.role === 'Gestor';

  const visibleTables = isGestor || !currentUser?.assignedTables || currentUser?.assignedTables === 'todas' 
    ? tables 
    : tables.filter(t => currentUser?.assignedTables.split(',').includes(t.id.toString()));

  const myOrders = isGestor 
    ? orders.filter(o => o.status === 'aberto')
    : orders.filter(o => o.status === 'aberto' && (o.waiterId === currentUser?.id || visibleTables.some(vt => vt.id === o.tableId)));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20 overflow-x-hidden">
      <header className="bg-white border-b border-slate-200 p-4 md:p-6 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
            <div className="overflow-hidden">
              <h1 className="text-lg md:text-2xl font-black text-slate-800 tracking-tighter uppercase italic truncate max-w-[200px] md:max-w-none">Espetinho <span className="text-red-600">Nordestino</span></h1>
              <p className="text-[8px] md:text-[10px] font-black opacity-30 uppercase tracking-widest leading-none">{currentUser?.name} • {currentUser?.role}</p>
            </div>
            <button 
              onClick={handleLogout}
              className="md:hidden p-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors"
            >
              <LogOut size={18} />
            </button>
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="flex bg-slate-100 rounded-2xl p-1 shadow-inner flex-1 md:flex-none">
            <button 
              onClick={() => setActiveTab('mesas')}
              className={`flex-1 md:flex-none px-4 md:px-8 py-2 md:py-2.5 rounded-xl font-black text-[9px] md:text-[10px] uppercase tracking-widest transition-all ${activeTab === 'mesas' ? 'bg-white shadow-md text-red-600' : 'opacity-40 hover:opacity-100'}`}
            >
              Mesas
            </button>
            <button 
              onClick={() => setActiveTab('pedidos')}
              className={`flex-1 md:flex-none px-4 md:px-8 py-2 md:py-2.5 rounded-xl font-black text-[9px] md:text-[10px] uppercase tracking-widest transition-all ${activeTab === 'pedidos' ? 'bg-white shadow-md text-red-600' : 'opacity-40 hover:opacity-100'}`}
            >
              Lista
            </button>
          </div>
            <button 
              onClick={handleRefresh}
              className={`p-3 rounded-xl transition-all ${isRefreshing ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-400 hover:text-red-600'}`}
            >
              <RefreshCw size={20} className={isRefreshing ? 'animate-spin' : ''} />
            </button>
            <button 
              onClick={handleLogout}
              className="hidden md:flex p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors ml-2"
            >
              <LogOut size={20} />
            </button>
        </div>
      </div>
    </header>

      <main className="p-4 md:p-6 max-w-7xl mx-auto">
        {activeTab === 'mesas' ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 md:gap-6">
            {[...visibleTables, ...specialTables].map(t => {
              const order = getTableOrder(t.id);
              const isBusy = !!order;
              
              let bgClass = "bg-white border-slate-100 border-2 hover:border-green-500 hover:bg-green-50/30 shadow-sm";
              let textClass = "text-slate-800";
              let badgeClass = "bg-green-500 text-white";

              if (t.id === 'Balcão') {
                bgClass = "bg-gradient-to-br from-orange-400 to-orange-600 border-none shadow-xl shadow-orange-500/20";
                textClass = "text-white";
                badgeClass = "bg-white/20 text-white";
              } else if (t.id === 'Online') {
                bgClass = "bg-gradient-to-br from-blue-400 to-blue-600 border-none shadow-xl shadow-blue-500/20";
                textClass = "text-white";
                badgeClass = "bg-white/20 text-white";
              } else if (isBusy) {
                bgClass = "bg-gradient-to-br from-red-500 to-red-600 border-none shadow-2xl shadow-red-500/30 ring-4 ring-red-50 scale-[1.02] md:scale-[1.05]";
                textClass = "text-white";
                badgeClass = "bg-white/20 text-white";
              }

              return (
                <div 
                  key={t.id} 
                  onClick={() => setSelectedTable(t)}
                  className={`relative rounded-[1.5rem] md:rounded-[2.5rem] p-3 md:p-4 flex flex-col items-center justify-center gap-0.5 md:gap-1 cursor-pointer transition-all active:scale-95 h-24 md:h-44 overflow-hidden group
                    ${bgClass}
                  `}
                >
                  <span className={`text-[6px] md:text-[10px] font-black uppercase tracking-widest opacity-60 ${textClass}`}>
                    {t.type === 'special' ? 'SETOR' : 'MESA'}
                  </span>
                  <span className={`text-sm md:text-3xl font-black tracking-tighter italic ${textClass}`}>
                    {t.name || t.id}
                  </span>
                  
                  {isBusy ? (
                    <div className={`mt-1 font-black text-[8px] md:text-lg px-2 py-1 rounded-full bg-black/10 ${textClass} font-sans`}>
                      R$ {order.total.toFixed(2)}
                    </div>
                  ) : (
                    <div className={`mt-1 px-2 py-1 rounded-full text-[5px] md:text-[8px] font-black uppercase tracking-widest ${badgeClass}`}>
                      LIVRE
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="max-w-2xl mx-auto space-y-3">
            {myOrders.length === 0 ? (
              <div className="text-center py-32 space-y-4 opacity-20">
                <ShoppingBag size={64} className="mx-auto" />
                <p className="font-black uppercase tracking-widest">Nenhum pedido ativo</p>
              </div>
            ) : (
              myOrders.map(o => (
                <div key={o.id} onClick={() => setSelectedTable({id: o.tableId, name: o.tableId})} className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 flex justify-between items-center shadow-sm hover:border-red-500 hover:shadow-xl cursor-pointer transition-all animate-fade-in group">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Origem:</span>
                       <h3 className="font-black text-xl md:text-2xl text-slate-800 italic uppercase">#{o.tableId}</h3>
                    </div>
                    <p className="text-[10px] font-bold opacity-30 uppercase tracking-widest">Atendente: {o.waiterName}</p>
                  </div>
                  <div className="text-right flex items-center gap-4 md:gap-6">
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-black uppercase opacity-20 font-sans tracking-widest">Valor</p>
                      <p className="text-xl md:text-2xl font-black text-red-600 italic tracking-tighter font-sans">R$ {o.total.toFixed(2)}</p>
                    </div>
                    <ChevronRight className="opacity-20 group-hover:text-red-600 transition-all" />
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Logic Modals */}
      {selectedTable && (
        <OrderModal 
          table={selectedTable} 
          currentOrder={getTableOrder(selectedTable.id)}
          products={products}
          categories={categories}
          onClose={() => setSelectedTable(null)} 
          onCheckout={(order) => { 
            setCheckoutOrder(order); 
            setSelectedTable(null); 
          }}
        />
      )}

      {checkoutOrder && (
        <CheckoutModal 
          order={checkoutOrder} 
          pixConfig={pixConfig}
          onClose={() => setCheckoutOrder(null)} 
          onFinish={(payment, receiptData) => {
            closeOrder(checkoutOrder.id, payment);
            setCheckoutOrder(null);
            if (receiptData) {
              setReceiptToView({ ...checkoutOrder, ...receiptData, payment });
            }
          }}
        />
      )}

      {receiptToView && (
        <ReceiptModal 
          receipt={receiptToView} 
          onClose={() => setReceiptToView(null)} 
        />
      )}
    </div>
  );
}

function OrderModal({ table, currentOrder, products, categories, onClose, onCheckout }) {
  const { orders, addOrder, updateOrderStatus, releaseTable } = useStore();
  const [cart, setCart] = useState(currentOrder ? currentOrder.items : []);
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

  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      if (cart.length === 0) {
        if (currentOrder && currentOrder.id) {
          if (window.confirm('Deseja liberar a mesa e cancelar os pedidos dela?')) {
            await releaseTable(table.id);
            onClose();
          }
        } else {
          onClose();
        }
        return;
      }
      await addOrder({ tableId: table.id, items: cart, total });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-white w-full max-w-6xl h-[92vh] md:h-[90vh] rounded-t-[3rem] md:rounded-[4rem] flex flex-col overflow-hidden shadow-2xl">
        <div className="p-4 md:p-10 border-b border-slate-100 flex justify-between items-center bg-white relative z-10 shrink-0">
          <div>
            <div className="flex items-center gap-2 md:gap-3">
              <span className="w-8 h-8 md:w-12 md:h-12 bg-red-600 text-white rounded-xl md:rounded-2xl flex items-center justify-center font-black italic text-xs md:text-xl shadow-lg shadow-red-600/20">#{table.id}</span>
              <h2 className="text-xl md:text-5xl font-black text-slate-800 tracking-tighter italic uppercase">Gerenciar</h2>
            </div>
            <p className="text-[8px] md:text-[10px] font-black opacity-30 uppercase tracking-[0.3em] mt-1 md:mt-2">Lançamento de Pedidos</p>
          </div>
          <button onClick={onClose} className="p-3 md:p-5 bg-slate-50 text-slate-400 rounded-2xl hover:bg-red-50 hover:text-red-600 transition-all"><X size={24} /></button>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col md:flex-row min-h-0">
          <div className="flex-1 overflow-y-auto p-4 md:p-10 no-scrollbar bg-white min-h-0">
            <div className="flex gap-2 md:gap-3 overflow-x-auto pb-6 md:pb-8 no-scrollbar sticky top-0 bg-white z-10">
              {categories.map(c => (
                <button 
                  key={c}
                  onClick={() => setSelectedCategory(c)}
                  className={`px-6 md:px-10 py-3 md:py-5 rounded-xl md:rounded-2xl font-black text-[8px] md:text-[10px] uppercase tracking-widest transition-all whitespace-nowrap border-2
                    ${selectedCategory === c ? 'bg-red-600 border-red-600 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400 hover:border-red-200'}
                  `}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4 pb-10">
              {products.filter(p => p.category === selectedCategory && p.active)
                .sort((a, b) => b.price - a.price)
                .map(p => (
                <button 
                  key={p.id} 
                  onClick={() => addToCart(p)}
                  disabled={p.stock <= (cart.find(c => c.id === p.id)?.qty || 0)}
                  className={`bg-slate-50 border-2 border-transparent p-3 md:p-6 rounded-2xl md:rounded-[2.5rem] text-left hover:border-red-500 hover:bg-white active:scale-95 transition-all group flex flex-col justify-between h-32 md:h-40 shadow-sm ${p.stock <= (cart.find(c => c.id === p.id)?.qty || 0) ? 'opacity-40 grayscale cursor-not-allowed' : ''}`}
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <h4 className="font-black text-[10px] md:text-sm text-slate-800 leading-tight uppercase italic group-hover:text-red-600 transition-colors truncate">
                      {p.name}
                    </h4>
                    <span className="text-[8px] md:text-[10px] text-slate-400 font-sans not-italic whitespace-nowrap">
                      Estoque: {(p.stock || 0) - (cart.find(c => c.id === p.id)?.qty || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-end">
                    <p className="text-sm md:text-2xl font-black text-slate-400 group-hover:text-red-600 transition-colors font-sans leading-none">R$ {p.price.toFixed(2)}</p>
                    <div className="bg-white w-7 h-7 md:w-10 md:h-10 rounded-lg md:rounded-2xl flex items-center justify-center shadow-sm group-hover:bg-red-600 group-hover:text-white transition-all shrink-0">
                      <Plus size={16} />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="w-full md:w-[400px] bg-slate-50 border-t-4 border-t-red-600 md:border-t-0 md:border-l border-slate-100 p-4 md:p-10 shrink-0 h-[45vh] md:h-auto flex flex-col shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] md:shadow-inner relative min-h-0">
            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4 md:hidden" />
            <div className="flex items-center gap-2 mb-4 md:mb-8 md:opacity-20 text-slate-800 shrink-0">
              <ShoppingBag size={16} className="text-red-600 md:text-current" />
              <h3 className="text-[10px] md:text-xs font-black uppercase tracking-widest leading-none mt-0.5">Itens na Mesa</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-2 md:space-y-4 pr-1 no-scrollbar min-h-0">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-10 text-center gap-2 md:gap-4">
                  <Plus size={32} />
                  <p className="font-black text-xs uppercase tracking-widest">Mesa vazia</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex justify-between items-center bg-white p-3 md:p-6 rounded-xl md:rounded-[2rem] shadow-sm border border-slate-200/50">
                    <div className="flex-1 overflow-hidden pr-2">
                      <p className="font-black text-[10px] md:text-xs text-slate-800 uppercase italic truncate">{item.name}</p>
                      <p className="text-[8px] md:text-[10px] font-black opacity-30 uppercase tracking-tighter mt-0.5 font-sans">R$ {item.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2 md:gap-4 bg-slate-50 p-1 md:p-2 rounded-lg md:rounded-2xl border border-slate-100">
                      <button onClick={() => removeFromCart(item.id)} className="w-6 h-6 md:w-10 md:h-10 rounded-lg bg-white flex items-center justify-center text-slate-400 hover:text-red-600 shadow-sm"><Minus size={14} /></button>
                      <span className="font-black text-sm md:text-lg w-4 md:w-6 text-center font-sans">{item.qty}</span>
                      <button 
                        onClick={() => addToCart(item)} 
                        disabled={item.qty >= (products.find(p => p.id === item.id)?.stock || 0)}
                        className={`w-6 h-6 md:w-10 md:h-10 rounded-lg bg-white flex items-center justify-center text-slate-400 hover:text-red-600 shadow-sm ${item.qty >= (products.find(p => p.id === item.id)?.stock || 0) ? 'opacity-20 cursor-not-allowed' : ''}`}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            <div className="mt-4 md:mt-8 pt-4 md:pt-10 border-t border-slate-200 shrink-0">
              <div className="flex justify-between items-end mb-4 md:mb-10 px-2">
                <span className="font-black opacity-20 uppercase text-[8px] md:text-xs tracking-widest italic">Total Parcial</span>
                <span className="text-xl md:text-5xl font-black text-slate-900 tracking-tighter italic font-sans leading-none">R$ {total.toFixed(2)}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={handleSave} 
                  disabled={saving}
                  className={`${saving ? 'bg-slate-400' : 'bg-slate-900'} text-white font-black py-4 md:py-7 rounded-2xl md:rounded-[2.5rem] text-[10px] uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 transition-all`}
                >
                  {saving ? 'SALVANDO...' : 'SALVAR'}
                </button>
                <button onClick={() => onCheckout({ ...currentOrder, items: cart, total, tableId: table.id, id: currentOrder?.id || Date.now() })} disabled={cart.length === 0} className="bg-red-600 disabled:opacity-30 text-white font-black py-4 md:py-7 rounded-2xl md:rounded-[2.5rem] text-[10px] uppercase tracking-widest shadow-lg shadow-red-600/30">Pagar</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckoutModal({ order, pixConfig, onClose, onFinish }) {
  const [method, setMethod] = useState('PIX');
  const [received, setReceived] = useState('');
  const [wantsReceipt, setWantsReceipt] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({ name: '', phone: '' });
  const [step, setStep] = useState(1);

  const change = Math.max(0, (parseFloat(received) || 0) - order.total);

  const handlePhoneChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 11);
    setCustomerInfo({...customerInfo, phone: val});
  };

  const handleFinish = () => {
    if (wantsReceipt && step === 1) {
      setStep(2);
    } else {
      onFinish({ method, received, change }, wantsReceipt ? customerInfo : null);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-0 md:p-10 bg-black/90 backdrop-blur-xl animate-fade-in">
      <div className="bg-white w-full max-w-lg h-full md:h-auto md:max-h-[95vh] md:rounded-[4rem] overflow-hidden shadow-2xl animate-slide-up flex flex-col">
        <div className="p-6 md:p-10 border-b border-slate-50 flex justify-between items-center bg-white shrink-0">
          <div>
            <h2 className="text-xl md:text-3xl font-black text-slate-800 tracking-tighter italic uppercase">{step === 1 ? 'Pagamento' : 'Nota'}</h2>
          </div>
          <button onClick={onClose} className="p-3 md:p-5 bg-slate-50 rounded-2xl text-slate-300 hover:bg-red-500 hover:text-white transition-all"><X size={20} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-10 space-y-4 md:space-y-8 no-scrollbar">
          {step === 1 ? (
            <>
              <div className="bg-slate-900 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] text-center shadow-inner">
                <p className="text-[8px] md:text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1 md:mb-3">Total Mesa #{order.tableId}</p>
                <h3 className="text-4xl md:text-6xl font-black text-white tracking-tighter italic font-sans">R$ {order.total.toFixed(2)}</h3>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'PIX', icon: <Smartphone size={20} />, color: 'bg-blue-600' },
                  { id: 'Dinheiro', icon: <Banknote size={20} />, color: 'bg-green-600' },
                  { id: 'Cartão', icon: <CreditCard size={20} />, color: 'bg-slate-800' }
                ].map(m => (
                  <button key={m.id} onClick={() => setMethod(m.id)} className={`flex flex-col items-center gap-2 md:gap-4 p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border-2 transition-all font-black text-[8px] md:text-[10px] uppercase tracking-widest ${method === m.id ? `${m.color} border-transparent text-white shadow-xl scale-105` : 'bg-white border-slate-100 text-slate-300'}`}>
                    <div className={method === m.id ? 'animate-bounce' : ''}>{m.icon}</div>
                    <span>{m.id}</span>
                  </button>
                ))}
              </div>

              <div className="min-h-[120px] md:min-h-[180px] flex flex-col justify-center">
                {method === 'Dinheiro' && (
                  <div className="space-y-4 md:space-y-6">
                    <div className="relative group">
                      <span className="absolute left-6 md:left-8 top-1/2 -translate-y-1/2 font-black text-xl md:text-3xl text-slate-200 font-sans">R$</span>
                      <input autoFocus type="number" placeholder="0,00" className="w-full bg-slate-50 border-2 border-slate-100 p-6 md:p-8 pl-16 md:pl-20 rounded-[2rem] md:rounded-[2.5rem] outline-none focus:border-green-500 font-black text-2xl md:text-4xl transition-all font-sans text-slate-900" value={received} onChange={e => setReceived(e.target.value)} />
                    </div>
                    {received && (
                      <div className="bg-green-500 p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] flex justify-between items-center shadow-xl shadow-green-500/20">
                        <span className="font-black text-[8px] md:text-[10px] uppercase tracking-widest text-white/60">Troco</span>
                        <span className="text-2xl md:text-4xl font-black text-white tracking-tighter italic font-sans">R$ {change.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                )}

                {method === 'PIX' && (
                  <div className="flex flex-col items-center gap-4 text-center">
                    {pixConfig.qrCode && <img src={pixConfig.qrCode} className="w-32 md:w-48 h-32 md:h-48 rounded-2xl shadow-xl" />}
                    <p className="font-black text-xs md:text-xl text-slate-800 italic tracking-tight">{pixConfig.key || 'DADOS NÃO CADASTRADOS'}</p>
                  </div>
                )}

                {method === 'Cartão' && (
                  <div className="flex flex-col items-center justify-center gap-4 opacity-20">
                    <CreditCard size={64} className="animate-pulse" />
                    <p className="font-black text-[10px] uppercase tracking-widest italic">Maquininha...</p>
                  </div>
                )}
              </div>

              <button onClick={() => setWantsReceipt(!wantsReceipt)} className={`w-full p-5 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border-2 flex items-center justify-between transition-all ${wantsReceipt ? 'bg-red-50 border-red-600 text-red-600' : 'bg-slate-50 border-slate-100 text-slate-400'}`}>
                <div className="flex items-center gap-3">
                  <Receipt size={20} />
                  <span className="font-black text-[8px] md:text-[10px] uppercase tracking-widest">Gerar Nota/Via Cliente?</span>
                </div>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${wantsReceipt ? 'bg-red-600 border-red-600' : 'border-slate-300'}`}>
                   {wantsReceipt && <CheckCircle2 size={16} className="text-white" />}
                </div>
              </button>
            </>
          ) : (
            <div className="space-y-6 md:space-y-8 animate-fade-in">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase opacity-30 tracking-widest ml-4">Nome do Cliente</label>
                <input autoFocus type="text" placeholder="Ex: João Silva" className="w-full bg-slate-50 border-2 border-slate-100 p-6 rounded-[2rem] outline-none focus:border-red-600 font-black text-xl text-slate-900" value={customerInfo.name} onChange={e => setCustomerInfo({...customerInfo, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase opacity-30 tracking-widest ml-4">WhatsApp (DDD + Número)</label>
                <input type="tel" placeholder="84999999999" className="w-full bg-slate-50 border-2 border-slate-100 p-6 rounded-[2rem] outline-none focus:border-red-600 font-black text-xl text-slate-900" value={customerInfo.phone} onChange={handlePhoneChange} />
              </div>
            </div>
          )}
        </div>

        <div className="p-4 md:p-10 pt-0 shrink-0 mt-auto">
          <button onClick={handleFinish} className="w-full bg-slate-900 text-white font-black py-5 md:py-8 rounded-full text-lg md:text-xl shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-4">
            {step === 1 ? (wantsReceipt ? 'AVANÇAR' : 'FINALIZAR') : 'GERAR NOTA'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ReceiptModal({ receipt, onClose }) {
  const receiptRef = useRef(null);
  const date = new Date().toLocaleDateString('pt-BR');
  const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  const handleShare = () => {
    const itemsText = receipt.items.map(i => `✅ ${i.qty}x ${i.name} (R$ ${(i.price * i.qty).toFixed(2)})`).join('%0A');
    const shareText = `*ESPETINHO NORDESTINO*%0A%0A` +
      `Obrigado pela preferência, ${receipt.name || 'cliente'}!%0A%0A` +
      itemsText +
      `%0A%0A*💰 Total: R$ ${receipt.total.toFixed(2)}*%0A%0A` +
      `💳 Pagamento: ${receipt.payment.method}%0A%0A` +
      `Siga-nos no Instagram para novidades:%0A` +
      `https://www.instagram.com/espetinho_nordestino_380/`;
    
    const cleanPhone = receipt.phone.replace(/\D/g, '');
    window.open(`https://wa.me/55${cleanPhone}?text=${shareText}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-0 md:p-4 bg-black/95 backdrop-blur-2xl animate-fade-in overflow-y-auto">
      <div className="bg-white w-full max-w-md md:rounded-[3rem] overflow-hidden shadow-2xl flex flex-col min-h-full md:min-h-0">
        <div className="p-6 md:p-8 border-b border-slate-50 flex justify-between items-center bg-white shrink-0">
          <h2 className="text-lg md:text-2xl font-black italic uppercase tracking-tighter">Nota de Consumo</h2>
          <button onClick={onClose} className="p-3 bg-slate-50 rounded-2xl text-slate-300 hover:text-red-600 transition-all"><X size={20} /></button>
        </div>

        <div className="flex-1 p-4 bg-slate-50/50 overflow-y-auto">
          <div ref={receiptRef} className="bg-white p-6 md:p-10 space-y-6 md:space-y-8 rounded-[1.5rem] md:rounded-[2rem] shadow-sm">
            <div className="text-center space-y-2">
              <h1 className="text-xl md:text-2xl font-black italic uppercase text-red-600 tracking-tighter">Espetinho Nordestino</h1>
              <p className="text-[8px] md:text-[10px] font-black opacity-30 uppercase tracking-widest">{date} • {time}</p>
            </div>

            <div className="border-y-2 border-dashed border-slate-100 py-6 md:py-8 space-y-4 md:space-y-6">
               <div className="flex justify-between text-[8px] md:text-[10px] font-black uppercase tracking-widest opacity-30">
                 <span>Item</span>
                 <span>Total</span>
               </div>
               {receipt.items.map((item, idx) => (
                 <div key={idx} className="flex justify-between items-start">
                   <div className="flex-1 pr-4 overflow-hidden">
                     <p className="font-black text-sm md:text-base uppercase italic leading-tight truncate">{item.name}</p>
                     <p className="text-[8px] md:text-[10px] font-bold opacity-20 uppercase font-sans">{item.qty}x R$ {item.price.toFixed(2)}</p>
                   </div>
                   <span className="font-black text-sm md:text-base italic font-sans shrink-0">R$ {(item.price * item.qty).toFixed(2)}</span>
                 </div>
               ))}
            </div>

            <div className="space-y-4">
               <div className="flex justify-between items-end">
                  <span className="text-[10px] font-black uppercase opacity-30 tracking-widest">Total</span>
                  <span className="text-3xl md:text-4xl font-black italic tracking-tighter font-sans">R$ {receipt.total.toFixed(2)}</span>
               </div>
               <div className="flex justify-between items-center text-[8px] md:text-[10px] font-black uppercase tracking-widest opacity-30 bg-slate-50 p-4 md:p-6 rounded-2xl md:rounded-3xl">
                  <span>Método</span>
                  <span className="text-slate-900">{receipt.payment.method}</span>
               </div>
            </div>

            <div className="text-center border-t border-slate-50 pt-4">
               <p className="text-[10px] font-black text-red-600 italic">@espetinho_nordestino_380</p>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8 pt-4 bg-white shrink-0">
           <div className="bg-blue-50 p-4 rounded-[2rem] border border-blue-100 mb-6 flex justify-between items-center text-blue-600">
              <span className="font-black text-xs italic uppercase truncate pr-4">{receipt.name || 'Cliente'}</span>
              <span className="font-black text-xs font-sans shrink-0">{receipt.phone || '--'}</span>
           </div>
           
           <div className="grid grid-cols-2 gap-3 mb-4">
              <button 
                onClick={async () => {
                  const blob = await toBlob(receiptRef.current);
                  const item = new ClipboardItem({ "image/png": blob });
                  navigator.clipboard.write([item]);
                  alert('Imagem copiada! Agora basta colar no Zap.');
                }}
                className="bg-slate-900 text-white font-black py-5 rounded-[2rem] text-sm flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <Copy size={18} /> COPIAR
              </button>
              <button 
                onClick={handleShare}
                className="bg-green-500 text-white font-black py-5 rounded-[2rem] text-sm flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <Send size={18} /> COMPARTILHAR
              </button>
           </div>

           <button onClick={onClose} className="w-full text-[10px] font-black uppercase tracking-widest text-slate-300">Fechar</button>
        </div>
      </div>
    </div>
  );
}
