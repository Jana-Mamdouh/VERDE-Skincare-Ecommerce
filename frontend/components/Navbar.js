'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { clearSession } from '../lib/api';
import { useStore } from './StoreProvider';
export default function Navbar() {
  const { user, count } = useStore(); const router = useRouter();
  function logout() { clearSession(); window.dispatchEvent(new Event('session-changed')); router.push('/'); }
  return <>
    <div className="announcement">Free standard delivery on orders of EGP 1,000 or more</div>
    <header className="site-header"><div className="nav-inner">
      <Link href="/" className="wordmark">verdé<span>.</span><small>SKINCARE</small></Link>
      <nav className="nav-links"><Link href="/#shop">Shop</Link><Link href="/#ritual">Our philosophy</Link>{user?.role === 'admin' && <Link href="/admin">Manage store</Link>}</nav>
      <div className="nav-actions">
        {user ? <><Link href={user.role === 'admin' ? '/admin' : '/orders'} className="account-link" title="Your account">{user.role === 'admin' ? 'Admin' : 'Orders'}</Link><button className="text-button logout" onClick={logout}>Sign out</button></> : <Link className="account-link" href="/login">Sign in</Link>}
        <Link href="/cart" className="bag-link" aria-label={'Shopping bag, '+count+' items'}><span className="bag-icon" aria-hidden="true"></span><span>Bag ({count})</span></Link>
      </div>
    </div></header>
  </>;
}
