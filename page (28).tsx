"use client";
import {useEffect,useRef,useState} from 'react';
import Shell from '@/components/Shell';import ServerHead,{sx} from '@/components/ServerHead';
const fmt=(b:number)=>b>=1073741824?(b/1073741824).toFixed(1)+' GB':b>=1048576?(b/1048576).toFixed(1)+' MB':b>=1024?Math.round(b/1024)+' KB':b+' B';
const TEXT=/\.(txt|yml|yaml|json|properties|log|cfg|conf|toml|md|ini|sk|mcmeta|xml|csv|secret|json5|lang)$/i;
export default function Files({params}:{params:{id:string}}){
 const id=params.id;const [path,setPath]=useState('');const [items,setItems]=useState<any[]>([]);const [err,setErr]=useState('');const [edit,setEdit]=useState<any>(null);const [busy,setBusy]=useState(false);const up=useRef<HTMLInputElement>(null);
 async function load(p?:string){try{const d=await sx(id,{op:'fs.list',path:p===undefined?path:p});setItems(d.items);setErr('')}catch(e:any){setErr(e.message);setItems([])}}
 useEffect(()=>{load(path)},[path]);
 const join=(n:string)=>(path?path+'/':'')+n;const crumbs=path?path.split('/'):[];
 async function run(fn:()=>Promise<any>){setBusy(true);try{await fn();setErr('')}catch(e:any){setErr(e.message)}setBusy(false);load()}
 async function open(it:any){if(it.dir){setPath(join(it.name));return}if(it.size>2*1048576||(!TEXT.test(it.name)&&it.size>262144)){setErr('This file is too large to edit here. Use download instead.');return}
  try{const d=await sx(id,{op:'fs.read',path:join(it.name)});setEdit({name:it.name,path:join(it.name),text:d.text})}catch(e:any){setErr(e.message)}}
 const save=()=>run(async()=>{await sx(id,{op:'fs.write',path:edit.path,text:edit.text});setEdit(null)});
 const del=(it:any)=>{if(confirm('Delete '+it.name+(it.dir?' and everything inside it':'')+'?'))run(()=>sx(id,{op:'fs.rm',path:join(it.name)}))};
 const ren=(it:any)=>{const n=prompt('New name',it.name);if(n&&n!==it.name)run(()=>sx(id,{op:'fs.mv',path:join(it.name),to:join(n)}))};
 const mkdir=()=>{const n=prompt('Folder name');if(n)run(()=>sx(id,{op:'fs.mkdir',path:join(n)}))};
 const nf=()=>{const n=prompt('File name (e.g. notes.txt)');if(n)run(()=>sx(id,{op:'fs.write',path:join(n),text:''}))};
 async function download(it:any){try{const d=await sx(id,{op:'fs.get',path:join(it.name)});const bin=atob(d.b64);const arr=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);const url=URL.createObjectURL(new Blob([arr]));const a=document.createElement('a');a.href=url;a.download=it.name;a.click();URL.revokeObjectURL(url)}catch(e:any){setErr(e.message)}}
 async function upload(files:FileList|null){if(!files)return;setBusy(true);try{for(const f of Array.from(files)){if(f.size>50*1048576)throw new Error(f.name+' is larger than 50 MB');const b64:string=await new Promise(res=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.readAsDataURL(f)});await sx(id,{op:'fs.put',path:join(f.name),b64})}setErr('')}catch(e:any){setErr(e.message)}setBusy(false);load();if(up.current)up.current.value=''}
 return <Shell active="overview"><ServerHead id={id} active="files"/>
  <div className="g fm"><div className="fm-bar"><div className="crumbs"><a onClick={()=>setPath('')}>/ server</a>{crumbs.map((c,i)=><a key={i} onClick={()=>setPath(crumbs.slice(0,i+1).join('/'))}>/ {c}</a>)}</div><div className="fm-act"><button className="pv-btn sm" onClick={nf}>＋ New file</button><button className="pv-btn sm" onClick={mkdir}>＋ New folder</button><button className="pv-btn cta sm" disabled={busy} onClick={()=>up.current&&up.current.click()}>⬆ Upload</button><input ref={up} type="file" multiple hidden onChange={e=>upload(e.target.files)}/></div></div>
  {err&&<div className="alert" style={{margin:'0 18px 12px'}}>{err}</div>}
  <div className="fm-list">{path&&<div className="fm-row" onClick={()=>setPath(crumbs.slice(0,-1).join('/'))}><span className="ic">↰</span><b>..</b><span/><span/><span/></div>}
   {items.map(it=><div className="fm-row" key={it.name}><span className="ic">{it.dir?'📁':/\.jar$/i.test(it.name)?'🧩':TEXT.test(it.name)?'📝':'📄'}</span><b onClick={()=>open(it)}>{it.name}</b><span className="mu">{it.dir?'—':fmt(it.size)}</span><span className="mu">{it.mtime?new Date(it.mtime).toLocaleString():''}</span><span className="ra">{!it.dir&&<a title="Download" onClick={()=>download(it)}>⬇</a>}<a title="Rename" onClick={()=>ren(it)}>✎</a><a title="Delete" className="dl" onClick={()=>del(it)}>🗑</a></span></div>)}
   {items.length===0&&!err&&<div className="mu" style={{padding:30,textAlign:'center'}}>This folder is empty. Start the server once to generate its files.</div>}</div></div>
  {edit&&<div className="modal-bg"><div className="modal ed"><div className="ed-h"><b>{edit.path}</b><button className="pv-btn sm" onClick={()=>setEdit(null)}>✕</button></div><textarea spellCheck={false} value={edit.text} onChange={e=>setEdit({...edit,text:e.target.value})}/><div className="ed-f"><span className="mu">Restart the server after editing config files.</span><button className="pv-btn cta" disabled={busy} onClick={save}>Save file</button></div></div></div>}
 </Shell>}
