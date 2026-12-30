"use client";
import {useEffect,useState} from 'react';
import Shell from '@/components/Shell';
export default function Account(){
 const [me,setMe]=useState<any>(null);const [msg,setMsg]=useState('');const [ok,setOk]=useState(false);const [busy,setBusy]=useState(false);
 useEffect(()=>{fetch('/api/auth/me').then(r=>r.json()).then(setMe).catch(()=>{})},[]);
 async function submit(e:any){e.preventDefault();setBusy(true);setMsg('');const form=e.currentTarget;const f=new FormData(form);const r=await fetch('/api/auth/password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({current:f.get('current'),next:f.get('next')})});const d=await r.json();setBusy(false);setOk(r.ok);setMsg(r.ok?'Password updated.':d.error);if(r.ok)form.reset()}
 return <Shell active="account" title="Account" sub="Your profile and security.">
  <div className="two"><div className="g panel"><h3>Profile</h3><div className="sub">Your login details.</div><div className="lbl">USERNAME</div><div className="in" style={{opacity:.8}}>{me?me.username:'…'}</div><div className="lbl">EMAIL</div><div className="in" style={{opacity:.8}}>{me?me.email:'…'}</div><div className="lbl">ROLE</div><div className="in" style={{opacity:.8,marginBottom:0}}>{me&&me.isAdmin?'Administrator':'Member'}</div></div>
   <form className="g panel" onSubmit={submit}><h3>Change password</h3><div className="sub">Use at least 8 characters.</div>{msg&&<div className={'alert '+(ok?'good':'')}>{msg}</div>}<div className="lbl">CURRENT PASSWORD</div><input className="in" name="current" type="password" required/><div className="lbl">NEW PASSWORD</div><input className="in" name="next" type="password" minLength={8} required/><button className="pv-btn cta" disabled={busy} style={{width:'100%'}}>{busy?'Saving…':'Update password'}</button></form></div>
 </Shell>}
