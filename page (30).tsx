"use client";
import {useEffect,useState} from 'react';
import Shell from '@/components/Shell';import ServerHead,{sx} from '@/components/ServerHead';
const fmt=(b:number)=>b>=1073741824?(b/1073741824).toFixed(2)+' GB':(b/1048576).toFixed(1)+' MB';
export default function Backups({params}:{params:{id:string}}){
 const id=params.id;const [items,setItems]=useState<any[]>([]);const [max,setMax]=useState(3);const [err,setErr]=useState('');const [ok,setOk]=useState('');const [busy,setBusy]=useState(false);
 async function load(){try{const d=await sx(id,{op:'bk.list'});setItems(d.items);setMax(d.max);setErr('')}catch(e:any){setErr(e.message)}}
 useEffect(()=>{load()},[]);
 async function run(fn:()=>Promise<any>,msg:string){setBusy(true);setOk('');setErr('');try{await fn();setOk(msg)}catch(e:any){setErr(e.message)}setBusy(false);load()}
 return <Shell active="overview"><ServerHead id={id} active="backups"/>
  <div className="g fm"><div className="fm-bar"><div><b>Backups</b><div className="mu" style={{fontSize:12,marginTop:3}}>{items.length} of {max} used · stored on the node</div></div><button className="pv-btn cta sm" disabled={busy||items.length>=max} onClick={()=>run(()=>sx(id,{op:'bk.create'}),'Backup created.')}>{busy?'Working…':'＋ Create backup'}</button></div>
  {err&&<div className="alert" style={{margin:'0 18px 12px'}}>{err}</div>}{ok&&<div className="okbox">{ok}</div>}
  <div className="fm-list">{items.map(b=><div className="fm-row" key={b.name}><span className="ic">🗄</span><b>{new Date(b.mtime).toLocaleString()}</b><span className="mu">{fmt(b.size)}</span><span/><span className="ra"><a title="Restore" onClick={()=>{if(confirm('Restore this backup? Current server files will be replaced and the server stopped.'))run(()=>sx(id,{op:'bk.restore',name:b.name}),'Restored. Start the server when ready.')}}>↺</a><a className="dl" title="Delete" onClick={()=>{if(confirm('Delete this backup?'))run(()=>sx(id,{op:'bk.rm',name:b.name}),'Backup deleted.')}}>🗑</a></span></div>)}{items.length===0&&<div className="mu" style={{padding:30,textAlign:'center'}}>No backups yet. Create one before big changes.</div>}</div></div>
 </Shell>}
