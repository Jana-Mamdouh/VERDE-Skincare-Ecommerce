'use client';
import Link from 'next/link';
import { money, useStore } from './StoreProvider';
export function ProductImage({product, className=''}) {
  return <img className={className} src={product.imageUrl || '/images/cream.webp'} alt={product.name} loading="lazy" onError={e=>{if(!e.currentTarget.src.endsWith('/images/cream.webp')) e.currentTarget.src='/images/cream.webp';}}/>;
}
export default function ProductCard({product:p}) {
  const {add} = useStore();
  return <article className="product-card">
    <Link href={'/products/'+p._id} className="product-image"><ProductImage product={p}/>{p.stock===0 && <span className="product-badge">Sold out</span>}</Link>
    <div className="product-info">
      <div className="product-meta">{p.category} / {p.size}</div>
      <Link href={'/products/'+p._id} className="product-name">{p.name}</Link>
      <div className="product-bottom"><span className="price">{money(p.price)}</span><button className="add-button" disabled={!p.stock} onClick={()=>add(p)} aria-label={'Add '+p.name+' to bag'}>{p.stock ? 'Add to bag +':'Sold out'}</button></div>
    </div>
  </article>;
}
