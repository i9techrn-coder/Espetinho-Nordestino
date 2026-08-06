import React, { createContext, useContext, useState, useEffect } from 'react';
import { products as initialProducts, categories as initialCategories } from '../data/products';
import { CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

const StoreContext = createContext();

export const StoreProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('jana_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [isGlobalLoading, setIsGlobalLoading] = useState(true);
  const [isStoreOpenManual, setIsStoreOpenManual] = useState(true);
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [tables, setTables] = useState(Array.from({ length: 20 }, (_, i) => ({ id: i + 1, name: `Mesa ${i+1}` })));
  const [orders, setOrders] = useState([]);
  const [pixConfig, setPixConfig] = useState({ key: '', qrCode: '' });
  const [contactConfig, setContactConfig] = useState({ phone: '5584997080020', instagram: 'espetinho_nordestino_380', address: 'Endereço do Estabelecimento' });
  const [orderMethods, setOrderMethods] = useState({ delivery: true, pickup: true });
  const [deliveryFees, setDeliveryFees] = useState([{ name: 'Centro', fee: 3 }, { name: 'Bairro A', fee: 5 }]);
  const [team, setTeam] = useState([]);
  const [toast, setToast] = useState(null);
  const [schedule, setSchedule] = useState({
    'Domingo': { open: '18:00', close: '23:00', active: true },
    'Segunda': { open: '18:00', close: '00:00', active: true },
    'Terça': { open: '18:00', close: '00:00', active: true },
    'Quarta': { open: '18:00', close: '00:00', active: true },
    'Quinta': { open: '18:00', close: '00:00', active: true },
    'Sexta': { open: '18:00', close: '02:00', active: true },
    'Sábado': { open: '18:00', close: '02:00', active: true },
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const mapOrderFromDb = (o) => ({
    ...o,
    // Realtime payloads send numeric fields as strings — always parse to number
    total: parseFloat(o.total) || 0,
    tableId: isNaN(o.table_id) ? o.table_id : parseInt(o.table_id),
    customerData: o.customer_data,
    waiterId: o.waiter_id,
    waiterName: o.waiter_name,
    paymentData: o.payment_data
  });

  const mapOrderToDb = (o) => ({
    id: o.id?.toString(),
    items: o.items,
    total: o.total,
    origin: o.origin,
    customer_data: o.customerData || o.customer_data,
    waiter_id: o.waiterId || o.waiter_id,
    waiter_name: o.waiterName || o.waiter_name,
    table_id: o.tableId?.toString() || o.table_id?.toString(),
    status: o.status,
    timestamp: o.timestamp || new Date().toISOString(),
    payment_data: o.paymentData || o.payment_data
  });

  // Initial Fetch & Real-time
  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: prods } = await supabase.from('jana_products').select('*').order('name');
        if (prods?.length) setProducts(prods);

        const { data: cats } = await supabase.from('jana_categories').select('*').order('id');
        if (cats?.length) setCategories(cats.map(c => c.name));

        const { data: ords } = await supabase.from('jana_orders').select('*').order('timestamp', { ascending: false });
        if (ords) setOrders(ords.map(mapOrderFromDb));

        const { data: tm } = await supabase.from('jana_team').select('*').order('name');
        if (tm?.length) setTeam(tm.map(u => ({ ...u, assignedTables: u.assigned_tables })));

        const { data: tbls } = await supabase.from('jana_tables').select('*').order('id');
        if (tbls?.length) setTables(tbls);

        const { data: conf } = await supabase.from('jana_config').select('*');
        if (conf) {
          const pix = conf.find(c => c.key === 'pix_jana');
          if (pix?.value) setPixConfig(pix.value);
          const status = conf.find(c => c.key === 'status_jana');
          if (status?.value) setIsStoreOpenManual(status.value.open);
          const sch = conf.find(c => c.key === 'schedule_jana');
          if (sch?.value) setSchedule(sch.value);
          const cont = conf.find(c => c.key === 'contact_jana');
          if (cont?.value) setContactConfig(cont.value);
          const meth = conf.find(c => c.key === 'methods_jana');
          if (meth?.value) setOrderMethods(meth.value);
          const fees = conf.find(c => c.key === 'delivery_fees_jana');
          if (fees?.value) setDeliveryFees(fees.value);
        }
      } catch (error) {
        console.error("Error fetching", error);
      } finally {
        setIsGlobalLoading(false);
      }
    };

    window.refreshData = fetchData;
    const refresh = async () => {
      try {
        const { data: ords } = await supabase.from('jana_orders').select('*').order('timestamp', { ascending: false });
        if (ords) setOrders(ords.map(mapOrderFromDb));
        
        const { data: tbls } = await supabase.from('jana_tables').select('*').order('id');
        if (tbls?.length) setTables(tbls);

        const { data: prods } = await supabase.from('jana_products').select('*').order('name');
        if (prods?.length) setProducts(prods);
      } catch (e) {
        console.error("Refresh failed", e);
      }
    };

    window.refreshData = refresh;
    fetchData();

    // REAL-TIME SUBSCRIPTION
    const channel = supabase.channel('jana_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'jana_orders' }, payload => {
        if (payload.eventType === 'INSERT') {
          setOrders(prev => {
            const mapped = mapOrderFromDb(payload.new);
            if (prev.find(o => String(o.id) === String(mapped.id))) return prev;
            return [mapped, ...prev];
          });
        } else if (payload.eventType === 'UPDATE') {
          setOrders(prev => prev.map(o => String(o.id) === String(payload.new.id) ? mapOrderFromDb(payload.new) : o));
        } else if (payload.eventType === 'DELETE') {
          setOrders(prev => prev.filter(o => String(o.id) !== String(payload.old.id)));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'jana_products' }, payload => {
        if (payload.eventType === 'UPDATE') {
          setProducts(prev => prev.map(p => p.id === payload.new.id ? payload.new : p));
        } else if (payload.eventType === 'INSERT') {
          setProducts(prev => [...prev, payload.new]);
        } else if (payload.eventType === 'DELETE') {
          setProducts(prev => prev.filter(p => p.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  useEffect(() => {
    if (currentUser) localStorage.setItem('jana_user', JSON.stringify(currentUser));
    else localStorage.removeItem('jana_user');
  }, [currentUser]);

  // Sync wrappers
  const updateTeam = async (newTeam) => {
    setTeam(newTeam);
    for (const member of newTeam) {
      const { assignedTables, ...rest } = member;
      await supabase.from('jana_team').upsert({ ...rest, assigned_tables: assignedTables });
    }
    showToast('Equipe atualizada com sucesso!');
  };

  const updateProducts = async (newProducts) => {
    // Only used for bulk if needed, mostly deprecated by specific methods below
    setProducts(newProducts);
    for (const p of newProducts) {
      await supabase.from('jana_products').upsert(p);
    }
  };

  const addProduct = async (product) => {
    const prodWithStock = { ...product, stock: product.stock !== undefined ? product.stock : 30 };
    setProducts(prev => [...prev, prodWithStock]);
    await supabase.from('jana_products').insert(prodWithStock);
    showToast('Produto adicionado!');
  };

  const editProduct = async (product) => {
    setProducts(prev => prev.map(p => p.id === product.id ? product : p));
    await supabase.from('jana_products').update(product).eq('id', product.id);
    showToast('Produto atualizado!');
  };

  const deleteProduct = async (id) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    await supabase.from('jana_products').delete().eq('id', id);
    showToast('Produto removido!');
  };

  const updateCategories = async (newCats) => {
    setCategories(newCats);
    await supabase.from('jana_categories').delete().neq('id', 0);
    await supabase.from('jana_categories').insert(newCats.map(name => ({ name })));
    showToast('Categorias atualizadas!');
  };

  const updateTables = async (newTables) => {
    setTables(newTables);
    for (const t of newTables) {
      await supabase.from('jana_tables').upsert(t);
    }
    showToast('Configuração de mesas salva!');
  };

  const updatePixConfig = async (newPix) => {
    setPixConfig(newPix);
    await supabase.from('jana_config').upsert({ key: 'pix_jana', value: newPix }, { onConflict: 'key' });
    showToast('Configuração PIX salva!');
  };

  const updateSchedule = async (newSch) => {
    setSchedule(newSch);
    await supabase.from('jana_config').upsert({ key: 'schedule_jana', value: newSch }, { onConflict: 'key' });
    showToast('Horários de funcionamento salvos!');
  };

  const updateContactConfig = async (newContact) => {
    setContactConfig(newContact);
    await supabase.from('jana_config').upsert({ key: 'contact_jana', value: newContact }, { onConflict: 'key' });
    showToast('Contatos salvos com sucesso!');
  };

  const updateOrderMethods = async (newMethods) => {
    setOrderMethods(newMethods);
    await supabase.from('jana_config').upsert({ key: 'methods_jana', value: newMethods }, { onConflict: 'key' });
    showToast('Métodos de pedido atualizados!');
  };

  const updateDeliveryFees = async (newFees) => {
    setDeliveryFees(newFees);
    await supabase.from('jana_config').upsert({ key: 'delivery_fees_jana', value: newFees }, { onConflict: 'key' });
    showToast('Taxas de entrega atualizadas!');
  };

  const toggleStore = async () => {
    const newState = !isStoreOpenManual;
    setIsStoreOpenManual(newState);
    await supabase.from('jana_config').upsert({ key: 'status_jana', value: { open: newState } }, { onConflict: 'key' });
    showToast(newState ? 'Loja aberta!' : 'Loja fechada!');
  };

  const addOrder = async (orderData) => {
    const origin = orderData.origin || 
                   (orderData.tableId === 'Online' ? 'Online' : 
                    orderData.tableId === 'Balcão' ? 'Balcão' : 
                    orderData.tableId ? 'Mesa' : 'Balcão');
    const isMesa = origin === 'Mesa';
    const existing = isMesa ? orders.find(o => o.tableId?.toString() === orderData.tableId?.toString() && o.status === 'aberto') : null;
    
    const dbOrder = mapOrderToDb({
      ...orderData,
      id: existing ? existing.id : Date.now(),
      status: 'aberto',
      origin,
      waiterId: orderData.waiterId || currentUser?.id || null,
      waiterName: orderData.waiterName || currentUser?.name || 'Sistema',
      timestamp: existing ? existing.timestamp : new Date().toISOString()
    });

    // Stock management - Optimized with local state and Promise.all
    const itemsBefore = existing ? existing.items : [];
    const itemsAfter = orderData.items;
    const stockUpdates = [];

    for (const item of itemsAfter) {
      const before = itemsBefore.find(i => i.id === item.id);
      const diff = item.qty - (before ? before.qty : 0);
      if (diff !== 0) {
        const currentProd = products.find(p => p.id === item.id);
        const newStock = (currentProd?.stock || 0) - diff;
        const isActive = newStock > 0;
        
        stockUpdates.push(
          supabase.from('jana_products').update({ stock: newStock, active: isActive }).eq('id', item.id)
        );
        setProducts(prev => prev.map(p => p.id === item.id ? { ...p, stock: newStock, active: isActive } : p));
      }
    }

    for (const before of itemsBefore) {
      if (!itemsAfter.find(i => i.id === before.id)) {
        const currentProd = products.find(p => p.id === before.id);
        const newStock = (currentProd?.stock || 0) + before.qty;
        const isActive = newStock > 0;
        
        stockUpdates.push(
          supabase.from('jana_products').update({ stock: newStock, active: isActive }).eq('id', before.id)
        );
        setProducts(prev => prev.map(p => p.id === before.id ? { ...p, stock: newStock, active: isActive } : p));
      }
    }
    
    if (stockUpdates.length > 0) await Promise.all(stockUpdates);

    // Optimistic update BEFORE network request
    const tempMapped = mapOrderFromDb(dbOrder);
    setOrders(prev => {
      const exists = prev.find(o => String(o.id) === String(tempMapped.id));
      if (exists) return prev.map(o => String(o.id) === String(tempMapped.id) ? tempMapped : o);
      return [tempMapped, ...prev];
    });

    const { data, error } = await supabase.from('jana_orders').upsert(dbOrder).select().single();
    if (error) {
      console.error("Supabase Error:", error);
      showToast('Erro ao salvar pedido', 'error');
    } else if (data) {
      // Optimistic update to ensure immediate UI refresh
      setOrders(prev => {
        const mapped = mapOrderFromDb(data);
        const exists = prev.find(o => String(o.id) === String(mapped.id));
        if (exists) return prev.map(o => String(o.id) === String(mapped.id) ? mapped : o);
        return [mapped, ...prev];
      });
      showToast('Pedido salvo!');
    }
  };

  const editOrder = async (orderData) => {
    const dbOrder = mapOrderToDb(orderData);
    const { data, error } = await supabase.from('jana_orders').upsert(dbOrder).select().single();
    if (error) {
      console.error("Supabase Error:", error);
      showToast('Erro ao editar pedido', 'error');
    } else if (data) {
      setOrders(prev => prev.map(o => String(o.id) === String(data.id) ? mapOrderFromDb(data) : o));
      showToast('Pedido atualizado!');
    }
  };

  const closeOrder = async (orderId, paymentDetails) => {
    // Optimistic update
    setOrders(prev => prev.map(o => String(o.id) === String(orderId) ? { ...o, status: 'finalizado', paymentData: paymentDetails } : o));
    
    const { data, error } = await supabase
      .from('jana_orders')
      .update({ status: 'finalizado', payment_data: paymentDetails })
      .eq('id', orderId)
      .select()
      .single();

    if (error) {
      console.error(error);
      showToast('Erro ao finalizar venda', 'error');
    } else if (data) {
      // Replace with server-confirmed record (ensures total is a number, not string)
      setOrders(prev => prev.map(o => String(o.id) === String(data.id) ? mapOrderFromDb(data) : o));
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    const orderToUpdate = orders.find(o => String(o.id) === String(orderId));
    if (!orderToUpdate) return;

    setOrders(prev => prev.map(o => String(o.id) === String(orderId) ? { ...o, status: newStatus } : o));
    
    // Return to stock if cancelled
    if (newStatus === 'cancelado' && orderToUpdate.items) {
      const stockUpdates = [];
      for (const item of orderToUpdate.items) {
        const currentProd = products.find(p => p.id === item.id);
        if (currentProd) {
          const newStock = (currentProd.stock || 0) + item.qty;
          const isActive = newStock > 0;
          stockUpdates.push(
            supabase.from('jana_products').update({ stock: newStock, active: isActive }).eq('id', item.id)
          );
          setProducts(prev => prev.map(p => p.id === item.id ? { ...p, stock: newStock, active: isActive } : p));
        }
      }
      if (stockUpdates.length > 0) await Promise.all(stockUpdates);
    }

    const { data: updatedData, error } = await supabase
      .from('jana_orders')
      .update({ status: newStatus })
      .eq('id', orderId)
      .select()
      .single();

    if (error) {
      console.error(error);
      showToast('Erro ao atualizar status', 'error');
    } else {
      if (updatedData) {
        // Replace with server-confirmed record (ensures total is a number, not string)
        setOrders(prev => prev.map(o => String(o.id) === String(updatedData.id) ? mapOrderFromDb(updatedData) : o));
      }
      showToast(newStatus === 'cancelado' ? 'Pedido cancelado' : 'Status atualizado');
    }
  };

  const releaseTable = async (tableId) => {
    const openOrders = orders.filter(o => o.tableId?.toString() === tableId?.toString() && o.status === 'aberto');
    if (openOrders.length === 0) return;

    const ids = openOrders.map(o => o.id);
    
    try {
      // Update all in one go
      await supabase.from('jana_orders').update({ status: 'cancelado' }).in('id', ids);
      
      // Return stock for all
      const stockUpdates = [];
      for (const orderToUpdate of openOrders) {
        if (orderToUpdate.items) {
          for (const item of orderToUpdate.items) {
            const currentProd = products.find(p => p.id === item.id);
            if (currentProd) {
              const newStock = (currentProd.stock || 0) + item.qty;
              const isActive = newStock > 0;
              stockUpdates.push(
                supabase.from('jana_products').update({ stock: newStock, active: isActive }).eq('id', item.id)
              );
              setProducts(prev => prev.map(p => p.id === item.id ? { ...p, stock: newStock, active: isActive } : p));
            }
          }
        }
      }
      if (stockUpdates.length > 0) await Promise.all(stockUpdates);
      
      // Update local state
      setOrders(prev => prev.map(o => ids.includes(o.id) ? { ...o, status: 'cancelado' } : o));
      showToast('Mesa liberada com sucesso!');
    } catch (err) {
      console.error(err);
      showToast('Erro ao liberar mesa', 'error');
    }
  };

  const login = (loginStr, password) => {
    const user = team.find(u => u.login === loginStr && u.password === password && u.active);
    if (user) {
      setCurrentUser(user);
      return { success: true, role: user.role };
    }
    return { success: false, message: 'Usuário ou senha inválidos' };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('jana_user');
  };

  const resetOrders = async () => {
    const { error } = await supabase.from('jana_orders').delete().neq('id', 0);
    if (error) {
      console.error(error);
      showToast('Erro ao zerar vendas', 'error');
    } else {
      setOrders([]);
      showToast('Vendas zeradas com sucesso!');
    }
  };

  const isStoreOpenAuto = () => {
    const now = new Date();
    const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const dayName = days[now.getDay()];
    const config = schedule[dayName];
    if (!config || !config.active) return false;
    const [hOpen, mOpen] = config.open.split(':').map(Number);
    const [hClose, mClose] = config.close.split(':').map(Number);
    const timeNow = now.getHours() * 60 + now.getMinutes();
    const timeOpen = hOpen * 60 + mOpen;
    let timeClose = hClose * 60 + mClose;
    if (timeClose < timeOpen) timeClose += 1440;
    return timeNow >= timeOpen && timeNow <= timeClose;
  };

  const isStoreOpen = isStoreOpenManual && isStoreOpenAuto();

    return (
    <StoreContext.Provider value={{ 
      isStoreOpen, isStoreOpenManual, toggleStore, 
      orders, setOrders, addOrder, closeOrder, updateOrderStatus, releaseTable, resetOrders, editOrder,
      refreshData: () => window.refreshData && window.refreshData(),
      team, setTeam: updateTeam,
      currentUser, login, logout,
      pixConfig, setPixConfig, updatePixConfig,
      contactConfig, setContactConfig, updateContactConfig,
      orderMethods, setOrderMethods, updateOrderMethods,
      deliveryFees, setDeliveryFees, updateDeliveryFees,
      categories, setCategories: updateCategories,
      products, setProducts: updateProducts,
      addProduct, editProduct, deleteProduct,
      schedule, setSchedule: updateSchedule,
      tables, setTables: updateTables,
      toast, showToast
    }}>
      {isGlobalLoading ? (
        <div className="fixed inset-0 bg-slate-50 flex items-center justify-center z-[999]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-500 font-black tracking-widest uppercase text-xs animate-pulse">Carregando...</p>
          </div>
        </div>
      ) : children}
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[200] animate-slide-down">
          <div className={`px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border ${toast.type === 'error' ? 'bg-red-600 border-red-500' : 'bg-slate-900 border-slate-800'} text-white`}>
            <CheckCircle2 size={20} className={toast.type === 'error' ? 'text-white' : 'text-green-400'} />
            <span className="font-black text-[10px] uppercase tracking-widest">{toast.message}</span>
          </div>
        </div>
      )}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
