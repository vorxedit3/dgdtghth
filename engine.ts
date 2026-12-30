import {localOp,logStream} from './local';import {getRemote,serversOf,getRemotes} from './store';
export const SSE={'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','X-Accel-Buffering':'no'};
export async function exec(nodeId:string,op:string,args:any):Promise<any>{
 if(nodeId==='local')return localOp(op,args);
 const r=await getRemote(nodeId);if(!r)throw new Error('Node not found');
 const res=await fetch(r.baseUrl+'/api/agent/exec',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+r.token},body:JSON.stringify({op,args}),cache:'no-store',signal:AbortSignal.timeout(op==='create'?900000:20000)});
 const d=await res.json().catch(()=>({}));if(!res.ok)throw new Error(d.error||('Remote node returned '+res.status));return d}
export async function logs(nodeId:string,uuid:string,signal?:AbortSignal){
 if(nodeId==='local')return new Response(logStream(uuid,signal),{headers:SSE});
 const r=await getRemote(nodeId);if(!r)throw new Error('Node not found');
 const res=await fetch(r.baseUrl+'/api/agent/logs?uuid='+encodeURIComponent(uuid),{headers:{Authorization:'Bearer '+r.token},signal,cache:'no-store'});
 return new Response(res.body,{headers:SSE})}
export async function pickNode(memory:number){
 const ids=['local',...(await getRemotes()).map(k=>k.id)];const all=await serversOf();let best='',bestFree=-1;
 for(const id of ids){try{const s=await exec(id,'specs',{});const alloc=all.filter(x=>x.nodeId===id&&x.kind==='engine').reduce((a,x)=>a+(x.memory||0),0)*1048576;const free=s.ramTotal*0.9-alloc;if(free>=memory*1048576&&free>bestFree){best=id;bestFree=free}}catch{}}
 if(!best)throw new Error('No node has enough free memory right now');return best}
