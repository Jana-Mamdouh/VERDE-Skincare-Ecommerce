'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {api,saveSession} from '../lib/api';
export default function AuthForm({signup=false}) {
  const router=useRouter();const [form,setForm]=useState({name:'',email:'',password:''});const [error,setError]=useState('');const [busy,setBusy]=useState(false);
  const set=k=>e=>setForm(old=>({...old,[k]:e.target.value}));
  async function submit(e){e.preventDefault();setError('');setBusy(true);try{
    const data=await api('/auth/'+(signup?'signup':'login'),{method:'POST',body:signup?form:{email:form.email,password:form.password}});
    saveSession(data.token,data.user);window.dispatchEvent(new Event('session-changed'));
    const next=new URLSearchParams(window.location.search).get('next');
    router.push(next==='cart'?'/cart':data.user.role==='admin'?'/admin':'/');
  }catch(e){setError(e.message);}finally{setBusy(false);}}
  return <section className="auth-wrap"><div className="auth-photo"><img src="/images/cleanser.webp" alt="VERDÉ daily cleanser"/><div><span className="eyebrow">YOUR EVERYDAY RITUAL</span><h2>A little time<br/>for yourself.</h2></div></div><div className="auth-panel"><Link href="/" className="back-link">← Back to shop</Link><div className="eyebrow">{signup?'JOIN VERDÉ':'WELCOME BACK'}</div><h1>{signup?'Create your account.':'Sign in.'}</h1><p className="muted">{signup?'Save your orders and make checkout easier.':'Sign in to your account to view your orders.'}</p>
  <form className="form" onSubmit={submit}>{signup&&<label>Your name<input required minLength={2} maxLength={100} autoComplete="name" value={form.name} onChange={set('name')}/></label>}<label>Email address<input required type="email" autoComplete="email" value={form.email} onChange={set('email')}/></label><label>Password<input required type="password" minLength={signup?8:1} maxLength={64} autoComplete={signup?'new-password':'current-password'} value={form.password} onChange={set('password')}/></label>{signup&&<p className="muted">Use at least 8 characters.</p>}{error&&<p className="error" role="alert">{error}</p>}<button className="btn primary full" disabled={busy}>{busy?'Please wait…':signup?'Create account':'Sign in'}</button></form>
  <p>{signup?'Already have an account? ':'New to VERDÉ? '}<Link href={signup?'/login':'/signup'} className="underlined">{signup?'Sign in':'Create an account'}</Link></p></div></section>;
}
