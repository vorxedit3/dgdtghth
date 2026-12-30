export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import crypto from 'crypto';import {appCreds,clientCreds,hasClientKey,serversOf,getSettings,saveServer,setPteroId} from '@/lib/store';import {getServer,createGameServer,createUser,resources} from '@/lib/pterodactyl';import {requireUser,fail,HttpError} from '@/lib/auth';import {exec,pickNode} from '@/lib/engine';import {engineView} from '@/lib/view';import {getRemote,nextServerId} from '@/lib/store';
export async function GET(req:Request){try{const host=(req.headers.get('x-forwarded-host')||req.headers.get('host')||'localhost').split(':')[0];const user=await requireUser();const rows=await serversOf(user.isAdmin?undefined:user.id);if(new URL(req.url).searchParams.get('lite'))return NextResponse.json({count:rows.length,max:(await getSettings()).free.maxServers});
 const out=await Promise.all(rows.map(async r=>{try{if(r.kind==='engine')return await engineView(r,host);const c=await appCreds(r.nodeId);const s:any=(await getServer(c,r.id)).attributes;let state:string|null=null;let use:any=null;if(await hasClientKey(r.nodeId)){try{const cc=await clientCreds(r.nodeId);const rs=(await resources(cc,r.uuid)).attributes;state=rs.current_state;use=rs.resources}catch{}}
  const al=(s.relationships&&s.relationships.allocations&&s.relationships.allocations.data||[]).map((a:any)=>a.attributes);const def=al.find((a:any)=>a.id===s.allocation)||al[0];const address=def?((def.alias||def.ip)+':'+def.port):null;
  const daysLeft=Math.max(0,Math.ceil((new Date(r.renewAt).getTime()-Date.now())/86400000));
  return {id:r.id,uuid:r.uuid,name:r.name,software:r.software||'Minecraft',install:s.status,state,address,memory:s.limits.memory,disk:s.limits.disk,cpu:s.limits.cpu,usedMem:use?use.memory_bytes:null,usedDisk:use?use.disk_bytes:null,usedCpu:use?use.cpu_absolute:null,renewAt:r.renewAt,daysLeft,suspended:!!r.suspended||!!s.suspended}}catch{return null}}));
 const gs=(await getSettings()).games;const SWL:any={paper:1,purpur:1,fabric:1,forge:1,vanilla:1,bds:1};
 return NextResponse.json(out.filter(Boolean).map((o:any)=>{const nm=String(o.software||'').split(' ')[0].toLowerCase();let lg:string|undefined;for(const g of gs)for(const x of g.softwares)if(x.name.toLowerCase()===nm&&x.logo)lg=x.logo;return {...o,logo:lg||(SWL[nm]?'/sw/'+nm+'.svg':'/grass.svg')}}))}catch(e:any){return fail(e)}}
export async function POST(req:Request){try{const user=await requireUser();const b=await req.json();const st=await getSettings();const f=st.free;
 const name=String(b.name||'').trim().slice(0,40);if(!name)throw new Error('Give your server a name');
 if(!user.isAdmin){const mine=await serversOf(user.id);if(mine.length>=f.maxServers)throw new Error('You reached the limit of '+f.maxServers+' servers')}
 const game=st.games.find(g=>g.id===b.gameId);const sw=game?.softwares.find(x=>x.id===b.softwareId);if(!game||!sw)throw new Error('Choose a game and software');
 const version=sw.versions.includes(b.version)?b.version:sw.versions[0];
 const clamp=(v:any,d:number,min:number,max:number)=>Math.max(min,Math.min(Number(v)||d,max));
 const limits=user.isAdmin?{memory:clamp(b.memory,f.memory,128,1000000),disk:clamp(b.disk,f.disk,512,10000000),cpu:clamp(b.cpu,f.cpu,10,10000)}:{memory:clamp(b.memory,f.memory,256,f.maxMemory),disk:clamp(b.disk,f.disk,1024,f.maxDisk),cpu:clamp(b.cpu,f.cpu,25,f.maxCpu)};
 let target=String(b.nodeId||'local');if(target==='auto')target=await pickNode(limits.memory*1);
 if(target==='local'||(await getRemote(target))){const uuid=crypto.randomUUID();const bedrock=game.id==='bedrock'||sw.id==='bds';const kind=bedrock?'bedrock':'java';
  const stype=String((sw as any).type||sw.id).toUpperCase();const plugin=!bedrock&&['PAPER','PURPUR','SPIGOT','FOLIA','PUFFERFISH','BUKKIT','LEAF'].includes(stype);
  const r:any=await exec(target,'create',{uuid,kind,plugin,type:stype,version,memory:limits.memory,cpu:limits.cpu,disk:limits.disk});
  const id=await nextServerId();await saveServer({id,uuid,name,ownerId:user.id,nodeId:target,software:sw.name+' '+version,kind:'engine',port:r.port,memory:limits.memory,disk:limits.disk,cpu:limits.cpu,type:kind,plugin});
  return NextResponse.json({id,uuid})}
 const c=await appCreds(b.nodeId);let pid=user.ptero?.[c.id];
 if(!pid){pid=await createUser(c,{email:user.email,username:user.username,password:crypto.randomBytes(12).toString('base64url')+'aA1!'});await setPteroId(user.id,c.id,pid)}
 const created:any=await createGameServer(c,{userId:pid,name,eggMatch:sw.eggMatch,versionVar:sw.versionVar,version,limits});
 await saveServer({id:created.attributes.id,uuid:created.attributes.uuid,name,ownerId:user.id,nodeId:c.id,software:sw.name+' '+version});
 return NextResponse.json({id:created.attributes.id,uuid:created.attributes.uuid})}catch(e:any){return fail(e)}}
