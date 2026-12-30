import {execFile,spawn} from 'child_process';import os from 'os';import fs from 'fs';import path from 'path';
const DATA=process.env.DATA_DIR||path.join(process.cwd(),'.data');const SRV=path.join(DATA,'servers');
const sh=(c:string,a:string[],t=60000):Promise<{ok:boolean;out:string;err:string}>=>new Promise(r=>execFile(c,a,{maxBuffer:1<<26,timeout:t},(e,o,er)=>r({ok:!e,out:String(o||''),err:String(er||'')})));
export const cname=(u:string)=>'bn-'+u.replace(/[^a-z0-9]/gi,'').slice(0,12);
const UN:any={b:1,kb:1e3,kib:1024,mb:1e6,mib:1048576,gb:1e9,gib:1073741824,tb:1e12,tib:1099511627776};
const num=(s:string)=>{const m=/([\d.]+)\s*([a-zA-Z]*)/.exec(s||'');if(!m)return 0;return parseFloat(m[1])*(UN[m[2].toLowerCase()]||1)};
const UUID_RE=/^[0-9a-f-]{36}$/i;
function safe(uuid:string,rel:any){if(!UUID_RE.test(String(uuid)))throw new Error('Bad server');const base=path.resolve(SRV,String(uuid));const full=path.resolve(base,'.'+path.sep+String(rel||''));if(full!==base&&!full.startsWith(base+path.sep))throw new Error('Bad path');return {base,full}}
const own=(f:string)=>{try{fs.chownSync(f,1000,1000)}catch{}};
const BKR=path.join(DATA,'backups');const BK_MAX=3;const MAXF=100*1048576;
const bkdir=(uuid:string)=>{safe(uuid,'');const d=path.join(BKR,String(uuid));fs.mkdirSync(d,{recursive:true});return d};
const bkname=(n:any)=>{const s=String(n||'');if(!/^[\w.-]+\.tar\.gz$/.test(s))throw new Error('Bad backup');return s};
const PLAYIT_JAR=path.join(process.cwd(),'assets','playit-gg.jar');
const tunCache:Record<string,{t:number;v:any}>={};
function findAddr(txt:string){let found='';for(const line of txt.split('\n')){if(!/playit|tunnel|address|ply\.gg|joinmc/i.test(line))continue;
 const d=line.match(/\b[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:joinmc\.link|ply\.gg|playit\.plus|playit\.gg)(?::\d{2,5})?\b/gi)||[];for(const x of d){if(!/^(api|www)\./i.test(x))found=x}
 if(/tunnel|address/i.test(line)){const ip=line.match(/\b\d{1,3}(?:\.\d{1,3}){3}:\d{4,5}\b/g)||[];for(const x of ip){if(!x.startsWith('127.')&&!x.startsWith('0.0.0.0')&&!x.startsWith('172.')&&!x.startsWith('10.'))found=x}}}
 return found}
const plCache:Record<string,{t:number;v:any}>={};
async function playersOf(uuid:string,kind:string){const c=plCache[uuid];if(c&&Date.now()-c.t<10000)return c.v;let v:any={online:0,max:0,names:[]};
 if(kind!=='bedrock'){const r=await sh('docker',['exec',cname(uuid),'rcon-cli','list'],8000);const m=/There are (\d+) of a max of (\d+) players online:?\s*(.*)/i.exec((r.out+' '+r.err).replace(/\u001b\[[0-9;]*m/g,'').replace(/\u00a7./g,''));if(m)v={online:+m[1],max:+m[2],names:m[3].split(',').map((x:string)=>x.trim()).filter(Boolean)}}
 plCache[uuid]={t:Date.now(),v};return v}
const diskCache:Record<string,{t:number;v:number}>={};
async function diskOf(uuid:string){const c=diskCache[uuid];if(c&&Date.now()-c.t<30000)return c.v;const r=await sh('du',['-sb',path.join(SRV,uuid)]);const v=r.ok?Number(r.out.split('\t')[0])||0:0;diskCache[uuid]={t:Date.now(),v};return v}
async function freePort(kind:string){const r=await sh('docker',['ps','-a','--filter','label=bn.port','--format','{{.Label "bn.port"}}']);const used=new Set(r.out.split('\n').map(x=>Number(x.trim())).filter(Boolean));let p=kind==='bedrock'?19132:25565;while(used.has(p))p++;return p}
export async function localOp(op:string,a:any):Promise<any>{
 fs.mkdirSync(SRV,{recursive:true});
 switch(op){
  case 'create':{const n=cname(a.uuid);const bedrock=a.kind==='bedrock';const port=await freePort(a.kind);const dir=path.join(SRV,a.uuid);fs.mkdirSync(dir,{recursive:true});
   const mem=Math.max(256,Number(a.memory)||1024);if(a.plugin&&!bedrock&&fs.existsSync(PLAYIT_JAR)){fs.mkdirSync(path.join(dir,'plugins'),{recursive:true});fs.copyFileSync(PLAYIT_JAR,path.join(dir,'plugins','playit-gg.jar'));try{fs.chmodSync(dir,0o777);fs.chmodSync(path.join(dir,'plugins'),0o777)}catch{}}const ver=String(a.version||'latest');
   const args=['run','-d','--name',n,'--restart','unless-stopped','-m',mem+'m','--memory-swap',mem+'m','--cpus',String(Math.max(0.1,(Number(a.cpu)||75)/100)),'--label','bn.port='+port,'-v',dir+':/data','-e','EULA=TRUE'];if(!bedrock)args.push('-e','ONLINE_MODE=FALSE','-e','ENABLE_WHITELIST=FALSE','-e','OVERRIDE_SERVER_PROPERTIES=false');
   if(bedrock){args.push('-p',port+':19132/udp','-e','VERSION='+(ver.toLowerCase()==='latest'?'LATEST':ver),'itzg/minecraft-bedrock-server')}
   else{args.push('-p',port+':25565','-e','TYPE='+String(a.type||'PAPER').toUpperCase(),'-e','VERSION='+(ver.toLowerCase()==='latest'?'LATEST':ver),'-e','MEMORY='+Math.max(192,mem-384)+'M','itzg/minecraft-server')}
   const r=await sh('docker',args,900000);if(!r.ok){fs.rmSync(dir,{recursive:true,force:true});throw new Error('Docker could not create the server: '+(r.err||'unknown error').slice(0,300))}return {port}}
  case 'power':{const s=String(a.signal);if(!['start','stop','restart','kill'].includes(s))throw new Error('Bad signal');const n=cname(a.uuid);const r=await sh('docker',s==='stop'||s==='restart'?[s,'-t','30',n]:[s,n],90000);if(!r.ok)throw new Error(r.err.slice(0,200)||'Docker error');return {ok:true}}
  case 'tunnel':{const k=a.uuid;const c=tunCache[k];if(c&&Date.now()-c.t<5000)return c.v;const n=cname(k);const l=await sh('docker',['logs','--tail','600',n],20000);const txt=(l.out+'\n'+l.err).replace(/\u001b\[[0-9;]*m/g,'');let v:any;const ad=findAddr(txt);
   if(ad)v={address:ad};else{const cl=(txt.match(/https:\/\/playit\.gg\/claim\/[A-Za-z0-9_-]+/g)||[]).pop();let secret=false;try{const cf=fs.readFileSync(path.join(SRV,k,'plugins','playit-gg','config.yml'),'utf8');secret=/agent-secret:\s*["']?[A-Za-z0-9]{8,}/.test(cf)}catch{}
    if(secret){const r=await sh('docker',['exec',n,'rcon-cli','playit','tunnel','get-address'],20000);const a2=findAddr(r.out+'\n'+r.err);v=a2?{address:a2}:{pending:true}}else v=cl?{claim:cl}:{pending:true}}
   tunCache[k]={t:Date.now(),v};return v}
  case 'fs.list':{const {full}=safe(a.uuid,a.path);const items=fs.readdirSync(full,{withFileTypes:true}).map(d=>{let s:any={size:0,mtimeMs:0};try{s=fs.statSync(path.join(full,d.name))}catch{}return {name:d.name,dir:d.isDirectory(),size:d.isDirectory()?0:s.size,mtime:s.mtimeMs}}).sort((x,y)=>(Number(y.dir)-Number(x.dir))||x.name.localeCompare(y.name));return {items}}
  case 'fs.read':{const {full}=safe(a.uuid,a.path);const s=fs.statSync(full);if(s.size>2*1048576)throw new Error('File too large to edit (max 2 MB)');return {text:fs.readFileSync(full,'utf8')}}
  case 'fs.get':{const {full}=safe(a.uuid,a.path);const s=fs.statSync(full);if(s.size>MAXF)throw new Error('File too large to download here (max 100 MB)');return {b64:fs.readFileSync(full).toString('base64')}}
  case 'fs.write':{const {full}=safe(a.uuid,a.path);fs.mkdirSync(path.dirname(full),{recursive:true});fs.writeFileSync(full,String(a.text==null?'':a.text));own(full);return {ok:true}}
  case 'fs.put':{const {full}=safe(a.uuid,a.path);const buf=Buffer.from(String(a.b64||''),'base64');if(buf.length>MAXF)throw new Error('File too large (max 100 MB)');fs.mkdirSync(path.dirname(full),{recursive:true});fs.writeFileSync(full,buf);own(full);return {ok:true}}
  case 'fs.mkdir':{const {full}=safe(a.uuid,a.path);fs.mkdirSync(full,{recursive:true});own(full);return {ok:true}}
  case 'fs.rm':{const {base,full}=safe(a.uuid,a.path);if(full===base)throw new Error('You cannot delete the server root');fs.rmSync(full,{recursive:true,force:true});return {ok:true}}
  case 'fs.mv':{const f=safe(a.uuid,a.path),t=safe(a.uuid,a.to);if(f.full===f.base||t.full===t.base)throw new Error('Bad path');fs.renameSync(f.full,t.full);return {ok:true}}
  case 'dl':{const u=new URL(String(a.url));if(u.protocol!=='https:'||u.hostname!=='cdn.modrinth.com')throw new Error('Download source not allowed');const {full}=safe(a.uuid,a.dest);const res=await fetch(u,{signal:AbortSignal.timeout(120000)});if(!res.ok)throw new Error('Download failed ('+res.status+')');const buf=Buffer.from(await res.arrayBuffer());if(buf.length>MAXF)throw new Error('File too large');fs.mkdirSync(path.dirname(full),{recursive:true});fs.writeFileSync(full,buf);own(full);return {ok:true}}
  case 'bk.list':{const d=bkdir(a.uuid);const items=fs.readdirSync(d).filter(x=>x.endsWith('.tar.gz')).map(x=>{const s=fs.statSync(path.join(d,x));return {name:x,size:s.size,mtime:s.mtimeMs}}).sort((x,y)=>y.mtime-x.mtime);return {items,max:BK_MAX}}
  case 'bk.create':{const d=bkdir(a.uuid);const {base}=safe(a.uuid,'');if(fs.readdirSync(d).filter(x=>x.endsWith('.tar.gz')).length>=BK_MAX)throw new Error('Backup limit reached ('+BK_MAX+'). Delete an old backup first.');
   await sh('docker',['exec',cname(a.uuid),a.kind==='bedrock'?'send-command':'rcon-cli',...(a.kind==='bedrock'?['save','hold']:['save-all','flush'])],20000);await new Promise(r=>setTimeout(r,1500));
   const name='backup-'+new Date().toISOString().replace(/[:.]/g,'-')+'.tar.gz';const r=await sh('tar',['-czf',path.join(d,name),'-C',base,'.'],900000);if(!r.ok)throw new Error('Backup failed: '+r.err.slice(0,200));return {ok:true,name}}
  case 'bk.rm':{const d=bkdir(a.uuid);fs.rmSync(path.join(d,bkname(a.name)),{force:true});return {ok:true}}
  case 'bk.restore':{const d=bkdir(a.uuid);const {base}=safe(a.uuid,'');const f=path.join(d,bkname(a.name));if(!fs.existsSync(f))throw new Error('Backup not found');await sh('docker',['stop','-t','30',cname(a.uuid)],90000);
   for(const x of fs.readdirSync(base))fs.rmSync(path.join(base,x),{recursive:true,force:true});const r=await sh('tar',['-xzf',f,'-C',base],900000);if(!r.ok)throw new Error('Restore failed: '+r.err.slice(0,200));await sh('chown',['-R','1000:1000',base],60000);return {ok:true}}
  case 'suspend':{await sh('docker',['stop','-t','30',cname(a.uuid)],90000);return {ok:true}}
  case 'delete':{await sh('docker',['rm','-f',cname(a.uuid)],60000);fs.rmSync(path.join(SRV,a.uuid),{recursive:true,force:true});return {ok:true}}
  case 'command':{const cmd=String(a.cmd||'').slice(0,300);if(!cmd)return {ok:true};const r=await sh('docker',['exec',cname(a.uuid),a.kind==='bedrock'?'send-command':'rcon-cli',...cmd.split(' ')],20000);return {ok:r.ok,out:r.out||r.err}}
  case 'stats':{const n=cname(a.uuid);const i=await sh('docker',['inspect','-f','{{.State.Status}}|{{.State.StartedAt}}',n],15000);
   if(!i.ok)return {state:'offline',cpu:0,mem:0,memLimit:0,rx:0,tx:0,disk:0,uptime:0};
   const [status,started]=i.out.trim().split('|');const running=status==='running';let cpu=0,mem=0,rx=0,tx=0;
   if(running){const s=await sh('docker',['stats','--no-stream','--format','{{.CPUPerc}}|{{.MemUsage}}|{{.NetIO}}',n],15000);const p=s.out.trim().split('|');cpu=parseFloat(p[0])||0;mem=num((p[1]||'').split('/')[0]);rx=num((p[2]||'').split('/')[0]);tx=num((p[2]||'').split('/')[1])}
   const up=running?Date.now()-new Date(started).getTime():0;const pl=(a.players&&running&&up>20000)?await playersOf(a.uuid,a.kind):undefined;return {state:running?'running':(status==='restarting'||status==='created')?'starting':'offline',cpu,mem,rx,tx,disk:await diskOf(a.uuid),uptime:up,players:pl}}
  case 'specs':{const c=os.cpus();const d=await sh('df',['-B1','--output=size,used',SRV],15000);let dt=0,du=0;if(d.ok){const l=d.out.trim().split('\n')[1];if(l){const p=l.trim().split(/\s+/).map(Number);dt=p[0]||0;du=p[1]||0}}
   const ps=await sh('docker',['ps','-q','--filter','name=bn-'],15000);return {host:os.hostname(),cores:c.length,model:c[0]?c[0].model:'',ramTotal:os.totalmem(),ramFree:os.freemem(),load:os.loadavg()[0],diskTotal:dt,diskUsed:du,running:ps.out.split('\n').filter(Boolean).length,docker:ps.ok}}
 }
 throw new Error('Unknown operation')}
export function logStream(uuid:string,signal?:AbortSignal){const enc=new TextEncoder();let p:any;
 return new ReadableStream({start(c){p=spawn('docker',['logs','-f','--tail','300',cname(uuid)]);const push=(d:Buffer)=>{try{c.enqueue(enc.encode('data: '+JSON.stringify(d.toString())+'\n\n'))}catch{}};p.stdout.on('data',push);p.stderr.on('data',push);p.on('close',()=>{try{c.close()}catch{}});if(signal)signal.addEventListener('abort',()=>{try{p.kill()}catch{}})},cancel(){try{p&&p.kill()}catch{}}})}
