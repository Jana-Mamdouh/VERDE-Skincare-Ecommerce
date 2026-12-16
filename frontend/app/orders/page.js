'use client';
import Link from 'next/link';
import OrderList from '../../components/OrderList';
import { useStore } from '../../components/StoreProvider';
export default function Orders(){const {ready,user}=useStore();return <section className="section"><div className="eyebrow">ACCOUNT</div><h1>Your orders.</h1>{!ready?<p>Loading…</p>:!user?<div className="empty"><p>Sign in to view your orders.</p><Link className="btn primary" href="/login">Sign in</Link></div>:<OrderList/>}</section>;}
