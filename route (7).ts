export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {ownServer,fail,HttpError} from '@/lib/auth';import {exec} from '@/lib/engine';
const API='https://api.modrinth.com/v2';const UA={'User-Agent':'BlazeNodes/4.0 (hosting dashboard)'};
function info(software:string){const parts=(software||'').split(' ');const nm=(parts[0]||'').toLowerCase();const ver=parts[1]||'';
 if(['paper','purpur','spigot','folia','pufferfish','bukkit','leaf'].includes(nm))return {type:'plugin',folder:'plugins',cat:'paper',loaders:['paper','spigot','bukkit','purpur','folia'],ver};
 if(nm==='fabric')return {type:'mod',folder:'mods',cat:'fabric',loaders:['fabric'],ver};
 if(nm==='forge')return {type:'mod',folder:'mods',cat:'forge',loaders:['forge'],ver};
 return null}
export async function GET(req:Request,{params}:{params:{id:string}}){try{const {row}=await ownServer(params.id);const i=info(row.software||'');if(!i||row.kind!=='engine')return NextResponse.json({supported:false});
 const q=new URL(req.url).searchParams.get('q')||'';const v=i.ver&&i.ver.toLowerCase()!=='latest'?i.ver:'';
 const facets=[['project_type:'+i.type],['categories:'+i.cat]];if(v)facets.push(['versions:'+v]);
 const res=await fetch(API+'/search?limit=24&index=downloads&query='+encodeURIComponent(q)+'&facets='+encodeURIComponent(JSON.stringify(facets)),{headers:UA,cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(!res.ok)throw new Error('Modrinth search failed ('+res.status+')');const d:any=await res.json();
 return NextResponse.json({supported:true,type:i.type,folder:i.folder,version:v,results:(d.hits||[]).map((h:any)=>({id:h.project_id,slug:h.slug,title:h.title,description:h.description,icon:h.icon_url,downloads:h.downloads,author:h.author}))})}catch(e:any){return fail(e)}}
export async function POST(req:Request,{params}:{params:{id:string}}){try{const {row}=await ownServer(params.id);const i=info(row.software||'');if(!i||row.kind!=='engine')throw new Error('This server type does not support plugins or mods');
 if(row.suspended)throw new HttpError(403,'Server is suspended. Renew it first.');const b=await req.json();const id=String(b.project||'').replace(/[^A-Za-z0-9_-]/g,'');if(!id)throw new Error('Pick a project');
 const v=i.ver&&i.ver.toLowerCase()!=='latest'?i.ver:'';
 const res=await fetch(API+'/project/'+id+'/version?loaders='+encodeURIComponent(JSON.stringify(i.loaders))+(v?'&game_versions='+encodeURIComponent(JSON.stringify([v])):''),{headers:UA,cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(!res.ok)throw new Error('Could not load versions ('+res.status+')');const vs:any[]=await res.json();if(!vs.length)throw new Error('No compatible version for '+(v||'this server')+' was found');
 const f=(vs[0].files||[]).find((x:any)=>x.primary)||(vs[0].files||[])[0];if(!f)throw new Error('This version has no downloadable file');
 const fn=String(f.filename||'').replace(/[^\w.\- +()\[\]]/g,'_');if(!/\.jar$/i.test(fn))throw new Error('Unsupported file type');
 await exec(row.nodeId,'dl',{uuid:row.uuid,url:f.url,dest:i.folder+'/'+fn});return NextResponse.json({ok:true,file:fn,folder:i.folder})}catch(e:any){return fail(e)}}
