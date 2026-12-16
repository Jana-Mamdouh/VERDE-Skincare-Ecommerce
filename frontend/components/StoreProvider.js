'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { api, getUser } from '../lib/api';
import { demoProducts } from '../lib/demo-products';
const Store = createContext(null);
export function useStore() { return useContext(Store); }
export const money = v => 'EGP ' + Number(v || 0).toLocaleString('en-EG', { maximumFractionDigits: 2 });
export default function StoreProvider({ children }) {
  const [products, setProducts] = useState(demoProducts);
  const [mode, setMode] = useState('loading');
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');
  async function refresh() {
    try { const data = await api('/products'); setProducts(data); setMode('live'); }
    catch { setProducts(demoProducts); setMode('preview'); }
  }
  useEffect(() => {
    const sync = () => setUser(getUser());
    sync(); refresh();
    try { const saved = JSON.parse(localStorage.getItem('verde-cart') || '[]'); if(Array.isArray(saved)) setCart(saved.filter(x => x?._id && Number.isInteger(x.quantity) && x.quantity > 0)); } catch {}
    setReady(true);
    window.addEventListener('session-changed', sync); window.addEventListener('storage', sync);
    return () => {window.removeEventListener('session-changed', sync); window.removeEventListener('storage', sync);};
  }, []);
  useEffect(() => { if (ready) localStorage.setItem('verde-cart', JSON.stringify(cart)); }, [cart, ready]);
  useEffect(() => { if (!message) return; const t = setTimeout(() => setMessage(''), 3000); return () => clearTimeout(t); },[message]);
  const lines = cart.map(item => {
    const current = products.find(p => p._id === item._id);
    return {...item, ...(current || {}), unavailable: mode === 'live' && !current};
  });
  function add(product) {
    if (!product.stock) return;
    const existing = cart.find(x => x._id === product._id);
    if(existing && existing.quantity >= Math.min(product.stock,20)) { setMessage('Maximum available quantity reached.'); return; }
    setCart(old => old.some(x => x._id === product._id) ? old.map(x => x._id === product._id ? {...x, quantity: Math.min(x.quantity+1, product.stock,20)} : x) : [...old, {...product, quantity:1}]);
    setMessage(product.name + ' added to your bag.');
  }
  function quantity(id,n) { const p = lines.find(x=>x._id===id); if (n<=0) return setCart(old=>old.filter(x=>x._id!==id)); setCart(old=>old.map(x=>x._id===id?{...x,quantity:Math.min(n,p.stock||x.quantity,20)}:x)); }
  const remove = id => setCart(old=>old.filter(x=>x._id!==id));
  return <Store.Provider value={{ products, mode, refresh, user, ready, cart:lines, add, quantity, remove, clear:()=>setCart([]), count:cart.reduce((n,x)=>n+x.quantity,0) }}>
    {children}{message && <div className="toast" role="status"><span className="checkmark">✓</span>{message}<button onClick={()=>setMessage('')} aria-label="Dismiss">×</button></div>}
  </Store.Provider>;
}
