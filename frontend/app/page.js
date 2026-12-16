'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useStore } from '../components/StoreProvider';
import ProductCard from '../components/ProductCard';
import {categories} from '../lib/demo-products';
export default function Home() {
  const {products, mode, refresh} = useStore(); const [category,setCategory]=useState('All'); const [search,setSearch]=useState(''); const [sort,setSort]=useState('featured');
  const filtered=useMemo(()=>{
    const rows=products.filter(p=>(category==='All'||p.category===category) && (p.name+' '+p.category+' '+p.description).toLowerCase().includes(search.toLowerCase().trim()));
    return [...rows].sort((a,b)=>sort==='low'?a.price-b.price:sort==='high'?b.price-a.price:sort==='az'?a.name.localeCompare(b.name):Number(b.featured)-Number(a.featured));
  },[products,category,search,sort]);
  return <>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow">EVERYDAY SKINCARE</div><h1>Good skin<br/>starts with<br/><em>good care.</em></h1><p>Thoughtfully simple essentials for the moments you take for yourself. Find your everyday routine.</p><Link href="#shop" className="btn primary">Explore the collection <span aria-hidden="true">›</span></Link></div>
      <div className="hero-photo"><img src="/images/hero.webp" alt="VERDÉ skincare cleanser, serum, cream and sunscreen in warm sunlight" fetchPriority="high"/></div>
    </section>
    <div className="service-strip"><span><span className="mini-icon">✦</span> Everyday essentials</span><span><span className="mini-icon">◇</span> Simple routines</span><span><span className="mini-icon">▱</span> Cash on delivery</span></div>
    <section id="shop" className="section shop-section">
      <div className="section-heading"><div><div className="eyebrow">THE COLLECTION</div><h2>Find your essentials.</h2></div><p>Make space for a ritual that's truly yours.</p></div>
      {mode==='preview' && <div className="preview-notice">Preview catalog · Connect the backend to place orders. <button onClick={refresh}>Retry connection</button></div>}
      <div className="shop-toolbar"><div className="filters" aria-label="Filter categories">{categories.map(c=><button key={c} className={c===category?'filter active':'filter'} onClick={()=>setCategory(c)} aria-pressed={category===c}>{c}</button>)}</div><div className="search-sort"><input aria-label="Search products" placeholder="Search products" value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label="Sort products" value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="az">Name A–Z</option></select></div></div>
      <div className="results-count">{filtered.length} {filtered.length===1?'product':'products'}</div>
      <div className="product-grid">{filtered.map(p=><ProductCard key={p._id} product={p}/>)}</div>
      {!filtered.length && <div className="empty"><h3>No products found</h3><p>Try a different search or category.</p><button className="btn secondary" onClick={()=>{setSearch('');setCategory('All');}}>Clear filters</button></div>}
    </section>
    <section id="ritual" className="ritual"><div className="ritual-image"><img src="/images/serum.webp" alt="Olive green VERDÉ serum bottle"/></div><div className="ritual-copy"><div className="eyebrow">A MOMENT FOR YOU</div><h2>Less noise.<br/><em>More care.</em></h2><p>Skincare should feel like a moment of calm, not another thing to figure out. Start with a few essentials and make the routine your own.</p><Link href="#shop" className="btn secondary">Discover your routine</Link></div></section>
  </>;
}
