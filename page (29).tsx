"use client";
import {useEffect,useState} from 'react';
import Shell from '@/components/Shell';import ServerHead,{sx} from '@/components/ServerHead';
const dl=(n:number)=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?Math.round(n/1e3)+'K':String(n);
export default function Plugins({params}:{params:{id:string}}){
 const id=params.id;const [q,setQ]=useState('');const [res,setRes]=useState<any[]>([]);const [meta,setMeta]=useState<any>(null);const [inst,setInst]=useState<any[]>([]);const [err,setErr]=useState('');const [ok,setOk]=useState('');const [busy,setBusy]=useState('');const [loading,setLoading]=useState(true);
 async function search(t=q){setLoading(true);try{const r=await fetch('/api/servers/'+id+'/plugins?q='+encodeURIComponent(t));const d=await r.json();if(!r.ok)throw new Error(d.error);setMeta(d);setRes(d.results||[]);setErr('')}catch(e:any){setErr(e.message)}setLoading(false)}
 async function list(folder:string){try{const d=await sx(id,{op:'fs.list',path:folder});setInst(d.items.filter((x:any)=>!x.dir&&/\.jar$/i.test(x.name)))}catch{setInst([])}}
 useEffect(()=>{search('')},[]);useEffect(()=>{if(meta&&meta.folder)list(meta.folder)},[meta&&meta.folder]);
 async function install(p:any){setBusy(p.id);setOk('');setErr('');try{const r=await fetch('/api/servers/'+id+'/plugins',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({project:p.id})});const d=await r.json();if(!r.ok)throw new Error(d.error);setOk(p.title+' installed. Restart the server to load it.');list(d.folder)}catch(e:any){setErr(e.message)}setBusy('')}
 async function rm(f:any){if(!confirm('Remove '+f.name+'?'))return;try{await sx(id,{op:'fs.rm',path:meta.folder+'/'+f.name});list(meta.folder)}catch(e:any){setErr(e.message)}}
 const kind=meta&&meta.type==='mod'?'mods':'plugins';
 return <Shell active="overview"><ServerHead id={id} active="plugins"/>
  {meta&&meta.supported===false&&<div className="g panel"><h3>Not available for this server</h3><div className="sub">Plugins and mods need Paper, Purpur, Spigot, Folia, Fabric or Forge. Vanilla and Bedrock servers do not support them.</div></div>}
  {meta&&meta.supported!==false&&<><div className="g fm"><div className="pl-search"><input className="in" placeholder={'Search '+kind+' on Modrinth…'} value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&search()}/><button className="pv-btn cta" onClick={()=>search()}>Search</button></div>
   {err&&<div className="alert" style={{margin:'0 18px 12px'}}>{err}</div>}{ok&&<div className="okbox">{ok}</div>}
   <div className="pl-grid">{loading&&<div className="mu" style={{padding:20}}>Loading…</div>}{res.map(p=><div className="pl-card" key={p.id}><div className="pl-ic">{p.icon?<img src={p.icon} alt=""/>:'🧩'}</div><div className="pl-b"><b>{p.title}</b><small>by {p.author} · ⬇ {dl(p.downloads)}</small><p>{p.description}</p></div><button className="pv-btn sm cta" disabled={busy===p.id} onClick={()=>install(p)}>{busy===p.id?'Installing…':'Install'}</button></div>)}</div></div>
   <div className="g fm" style={{marginTop:18}}><div className="fm-bar"><b>Installed {kind} ({inst.length})</b></div><div className="fm-list">{inst.map(f=><div className="fm-row" key={f.name}><span className="ic">🧩</span><b>{f.name}</b><span className="mu">{(f.size/1048576).toFixed(2)} MB</span><span/><span className="ra"><a className="dl" onClick={()=>rm(f)}>🗑</a></span></div>)}{inst.length===0&&<div className="mu" style={{padding:24,textAlign:'center'}}>Nothing installed yet.</div>}</div></div></>}
 </Shell>}
