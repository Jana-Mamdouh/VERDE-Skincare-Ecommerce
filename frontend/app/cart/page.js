'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useStore, money } from '../../components/StoreProvider';
import {ProductImage} from '../../components/ProductCard';
import {api} from '../../lib/api';
export default function Cart() {
  const {cart, mode, ready, user, quantity, remove, clear} = useStore();
  const [form,setForm]=useState({customerName:'',phone:'',address:''}); const [error,setError]=useState(''); const [busy,setBusy]=useState(false); const [order,setOrder]=useState(null);
  const subtotal=cart.reduce((sum,p)=>sum+Math.round(p.price*100)*p.quantity,0)/100;
  const delivery=subtotal>=1000||!cart.length?0:60;
  const invalid=cart.some(p=>p.unavailable||p.quantity>p.stock);
  function field(k){return e=>setForm(old=>({...old,[k]:e.target.value}));}
  async function submit(e){ e.preventDefault(); setError(''); setBusy(true);
    try { const result=await api('/orders',{method:'POST',body:{...form,items:cart.map(p=>({productId:p._id,quantity:p.quantity}))}}); setOrder(result); clear(); }
    catch(e){setError(e.message);}finally{setBusy(false);}
  }
  if(order)return <section className="section empty"><div className="success-mark">✓</div><h1>Order request received.</h1><p>Reference: {order._id.slice(-8).toUpperCase()} · {money(order.total)}</p><p>We will confirm availability and delivery before dispatch. No online payment was taken.</p><Link href="/orders" className="btn primary">View my orders</Link></section>;
  return <section className="section cart-page"><div className="eyebrow">YOUR SELECTION</div><h1>Your shopping bag.</h1>{!ready?<p>Loading bag…</p>:!cart.length?<div className="empty"><h3>Your bag is empty</h3><p>Find something for your everyday ritual.</p><Link href="/#shop" className="btn primary">Explore products</Link></div>:<div className="cart-layout">
  <div className="cart-lines">{cart.map(p=><article className="cart-line" key={p._id}><ProductImage product={p}/><div><Link className="product-name" href={'/products/'+p._id}>{p.name}</Link><p className="muted">{p.size} · {money(p.price)}</p><div className="quantity"><button onClick={()=>quantity(p._id,p.quantity-1)} aria-label={'Decrease '+p.name}>−</button><span>{p.quantity}</span><button disabled={p.quantity>=Math.min(p.stock,20)||p.unavailable} onClick={()=>quantity(p._id,p.quantity+1)} aria-label={'Increase '+p.name}>+</button></div>{(p.unavailable||p.quantity>p.stock)&&<p className="error">Quantity unavailable</p>}</div><div className="line-right"><strong>{money(p.price*p.quantity)}</strong><button className="text-button" onClick={()=>remove(p._id)}>Remove</button></div></article>)}</div>
  <div className="summary"><h2>Order summary</h2><div className="summary-row"><span>Subtotal</span><span>{money(subtotal)}</span></div><div className="summary-row"><span>Delivery</span><span>{delivery?money(delivery):'Free'}</span></div><div className="summary-row total"><span>Estimated total</span><span>{money(subtotal+delivery)}</span></div>
  {mode!=='live'?<p className="preview-notice">Connect the backend to place an order.</p>:!user?<><p>Sign in to complete your order.</p><Link href="/login?next=cart" className="btn primary full">Sign in to checkout</Link></>:<form onSubmit={submit} className="form compact"><h3>Delivery details</h3><label>Full name<input required minLength={2} maxLength={100} value={form.customerName} onChange={field('customerName')} autoComplete="name"/></label><label>Phone<input required type="tel" minLength={7} maxLength={25} value={form.phone} onChange={field('phone')} autoComplete="tel"/></label><label>Delivery address<textarea required minLength={10} maxLength={500} value={form.address} onChange={field('address')} autoComplete="street-address"/></label><p className="muted">Cash on delivery · Availability confirmed by the store.</p>{error&&<p className="error" role="alert">{error}</p>}<button className="btn primary full" disabled={busy||invalid}>{busy?'Submitting…':'Place order request'}</button></form>}
  <Link className="back-link" href="/#shop">← Continue shopping</Link></div></div>}</section>;
}
