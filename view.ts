import {exec} from './engine';import {getRemote,setTunnel,type ServerRow} from './store';
export async function engineView(r:ServerRow,host:string){
 let st:any;try{st=await exec(r.nodeId,'stats',{uuid:r.uuid})}catch{st={state:'offline',cpu:0,mem:0,disk:0}}
 let tun:string|null=r.tunnel||null;let claim:string|null=null;let hint:string|null=null;let address:string|null=null;
 if(r.plugin){
  if(!tun&&st.state==='running'){try{const t=await exec(r.nodeId,'tunnel',{uuid:r.uuid,kind:r.type});if(t.address){tun=t.address;await setTunnel(r.id,t.address)}else if(t.claim)claim=t.claim;else hint='Starting your tunnel…'}catch{hint='Starting your tunnel…'}}
  if(!tun&&!claim&&!hint)hint='Start the server to get your address';
  address=tun}
 else{let h=process.env.PUBLIC_HOST||host;if(r.nodeId!=='local'){const rc=await getRemote(r.nodeId);if(rc){try{h=rc.host||new URL(rc.baseUrl).hostname}catch{}}}address=h+':'+r.port;hint=null}
 const daysLeft=Math.max(0,Math.ceil((new Date(r.renewAt).getTime()-Date.now())/86400000));
 return {id:r.id,uuid:r.uuid,name:r.name,software:r.software||'Minecraft',install:'installed',state:st.state,address,claim,tunnelHint:hint,memory:r.memory||1024,disk:r.disk||10240,cpu:r.cpu||75,usedMem:st.mem,usedDisk:st.disk,usedCpu:st.cpu,renewAt:r.renewAt,daysLeft,suspended:!!r.suspended}}
