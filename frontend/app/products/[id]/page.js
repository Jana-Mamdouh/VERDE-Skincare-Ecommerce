'use client';
import Link from 'next/link';
import { useStore, money } from '../../../components/StoreProvider';
import {ProductImage} from '../../../components/ProductCard';
export default function ProductPage({params}) {
  const {products,mode,add}=useStore();const p=products.find(x=>x._id===params.id);
  if(!p) return <section className="section empty"><h1>{mode==='loading'?'Loading product…':'Product not found'}</h1><Link href="/#shop" className="btn secondary">Back to shop</Link></section>;
  return <section className="section"><Link href="/#shop" className="back-link">← Back to collection</Link><div className="detail"><ProductImage product={p}/><div className="detail-copy"><div className="eyebrow">{p.category} · {p.size}</div><h1>{p.name}</h1><p className="detail-price">{money(p.price)}</p><p>{p.description}</p><div className="availability">{p.stock>0?'● In stock':'Out of stock'}</div><button className="btn primary" onClick={()=>add(p)} disabled={!p.stock}>Add to bag +</button><Link href="/cart" className="btn secondary">View shopping bag</Link><p className="muted">Cash on delivery. Final product labelling and ingredients should be confirmed before use.</p>{mode==='preview' && <p className="preview-notice">Preview product — ordering requires the backend.</p>}</div></div></section>;
}
