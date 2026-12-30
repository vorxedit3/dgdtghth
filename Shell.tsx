"use client";
import {useEffect,useState} from 'react';
import Logo from './Logo';
const Ic=(d:any)=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
const I:any={
 servers:Ic(<><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/></>),
 create:Ic(<><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></>),
 account:Ic(<><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></>),
 admin:Ic(<><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></>),
 chat:Ic(<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.2A8 8 0 1121 12z"/>),
 search:Ic(<><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></>)};
export default function Shell(props:{active:string;title?:string;sub?:string;action?:any;adminOnly?:boolean;crumb?:string;children:any}){
 const [me,setMe]=useState<any>(null);const [open,setOpen]=useState(false);const [dc,setDc]=useState('');const [cnt,setCnt]=useState<any>(null);const [q,setQ]=useState('');
 useEffect(()=>{fetch('/api/auth/me').then(async r=>{if(r.status===401){location.href='/login';return}setMe(await r.json())}).catch(()=>{});fetch('/api/config').then(r=>r.json()).then(c=>setDc(c.discordUrl||'')).catch(()=>{});fetch('/api/servers?lite=1').then(r=>r.json()).then(d=>{if(d&&d.max!==undefined)setCnt(d)}).catch(()=>{})},[]);
 async function logout(){await fetch('/api/auth/logout',{method:'POST'});location.href='/'}
 if(!me)return <div className="app"><main className="main"><div className="skel"/></main></div>;
 const L=(href:string,k:string,label:string,ic:any,badge?:any)=><a href={href} className={props.active===k?'on':''}>{ic}<em>{label}</em>{badge!==undefined&&badge!==null&&<small className="bd">{badge}</small>}</a>;
 const blocked=props.adminOnly&&!me.isAdmin;const pct=cnt?Math.min(100,cnt.count/Math.max(cnt.max,1)*100):0;
 return <div className="app"><aside className={'side '+(open?'open':'')}><div className="brand"><Logo/></div>{L('/dashboard','overview','Servers',I.servers,cnt?cnt.count:null)}{L('/dashboard/create','create','New server',I.create)}{L('/dashboard/account','account','Account',I.account)}{me.isAdmin&&L('/admin','admin','Admin panel',I.admin)}
  <div className="grp">Resources</div>{dc&&<a href={dc} target="_blank" rel="noreferrer">{I.chat}<em>Discord</em><small className="bd">↗</small></a>}
  <div className="plan"><b>Free plan</b><span>{cnt?cnt.count+' / '+cnt.max+' servers':'…'}</span><div className="pbar"><i style={{width:pct+'%'}}/></div></div>
  <div className="me"><div className="av">{me.username.slice(0,1).toUpperCase()}</div><div><b>{me.username}</b><small>{me.isAdmin?'Administrator':'Member'}</small></div><a className="lo" onClick={logout} title="Log out">⏻</a></div></aside>
  <div style={{minWidth:0}}><div className="topbar"><button className="burger" onClick={()=>setOpen(!open)}>{open?'✕':'☰'}</button><div className="crumb"><a href="/dashboard">Servers</a>{props.crumb&&<><span>/</span><b>{props.crumb}</b></>}</div><form className="tsearch" onSubmit={e=>{e.preventDefault();location.href='/dashboard?q='+encodeURIComponent(q)}}>{I.search}<input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search servers…"/><kbd>Enter</kbd></form></div>
  <main className="main" onClick={()=>open&&setOpen(false)}>{props.title&&<div className="top"><div><h1>{props.title}</h1>{props.sub&&<p>{props.sub}</p>}</div>{props.action}</div>}{blocked?<div className="alert">This page is for admins only.</div>:props.children}</main></div></div>}
