"use client";
import {useEffect,useState} from 'react';
export async function sx(id:string,body:any){const r=await fetch('/api/servers/'+id+'/fs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Request failed');return d}
const TABS=[['console','Overview',''],['files','Files','/files'],['plugins','Plugins & mods','/plugins'],['backups','Backups','/backups'],['settings','Settings','/settings']];
export default function ServerHead({id,active}:{id:string;active:string}){
 const [s,setS]=useState<any>(null);const [busy,setBusy]=useState(false);
 const f=()=>fetch('/api/servers').then(r=>r.json()).then(l=>{if(Array.isArray(l))setS(l.find((x:any)=>x.uuid===id))}).catch(()=>{});
 useEffect(()=>{f();const t=setInterval(f,6000);return()=>clearInterval(t)},[id]);
 async function power(sig:string){setBusy(true);try{await fetch('/api/servers/'+id+'/power',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({signal:sig})})}catch{}setTimeout(()=>{setBusy(false);f()},1500)}
 const st=s?(s.suspended?'Suspended':s.state==='running'?'Online':s.state==='starting'?'Starting':'Offline'):'';const running=st==='Online'||st==='Starting';
 const gb=s?(s.memory>=1024?(s.memory/1024)+' GB':s.memory+' MB'):'';
 return <div className="shead"><div className="sh-banner"><div className="sh-ic"><img src={(s&&s.logo)||'/grass.svg'} alt="" onError={(e:any)=>{e.currentTarget.src='/grass.svg'}}/></div><div className="sh-t"><h1>{s?s.name:'Server'}{s&&<span className={'spill '+(st==='Online'?'ok':st==='Starting'?'warn':'off')}>{st==='Starting'&&<i className="spin"/>}{st}</span>}</h1><p>{s?s.software+'  ·  '+gb+'  ·  Free plan':'Loading…'}</p></div>
   <div className="sh-act">{!running&&<button className="ibtn go" disabled={busy||(s&&s.suspended)} onClick={()=>power('start')} title="Start">▶</button>}{running&&<button className="ibtn" disabled={busy} onClick={()=>power('restart')} title="Restart"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12a9 9 0 11-3-6.7"/><path d="M21 4v5h-5"/></svg></button>}{running&&<button className="ibtn stop" disabled={busy} onClick={()=>power('stop')} title="Stop">■</button>}</div></div>
  <div className="mtabs">{TABS.map(t=><a key={t[0]} href={'/dashboard/servers/'+id+t[2]} className={active===t[0]?'on':''}>{t[1]}</a>)}</div></div>}
