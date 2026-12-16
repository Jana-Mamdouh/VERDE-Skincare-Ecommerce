'use client';
import { useEffect,useState } from 'react';
import { api } from '../lib/api';
import { money } from './StoreProvider';
export default function OrderList({admin=false}){
 const [orders,setOrders]=useState([]);const [error,setError]=useState('');const [loading,setLoading]=useState(true);const [saving,setSaving]=useState('');
 useEffect(()=>{api('/orders').then(setOrders).catch(e=>setError(e.message)).finally(()=>setLoading(false));},[]);
 async function status(id,status){setError('');setSaving(id);try{const result=await api('/orders/'+id,{method:'PATCH',body:{status}});setOrders(old=>old.map(o=>o._id===id?result:o));}catch(e){setError(e.message);}finally{setSaving('');}}
 return <>{error&&<p className="error" role="alert">{error}</p>}{loading?<p>Loading orders…</p>:orders.length===0?<div className="empty"><h3>No orders yet</h3><p>Orders will appear here when submitted.</p></div>:<div className="order-grid">{orders.map(o=><article className="panel order" key={o._id}><div className="order-top"><div><div className="eyebrow">ORDER #{o._id.slice(-8).toUpperCase()}</div><h3>{money(o.total)}</h3><p className="muted">{new Date(o.createdAt).toLocaleDateString('en-GB')}</p></div><span className={'status '+o.status}>{o.status}</span></div><ul>{o.items.map(i=><li key={i.productId}>{i.name} × {i.quantity}<span>{money(i.price*i.quantity)}</span></li>)}</ul><p className="muted">Delivery: {money(o.delivery)} · Cash on delivery</p>{admin&&<><div className="order-contact"><b>{o.customerName}</b><p>{o.phone}</p><p>{o.address}</p></div><label>Update status<select disabled={saving===o._id} value={o.status} onChange={e=>status(o._id,e.target.value)}>{['pending','confirmed','shipped','cancelled'].map(s=><option key={s} value={s}>{s}</option>)}</select></label></>}</article>)}</div>}</>;
}
