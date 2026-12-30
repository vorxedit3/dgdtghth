export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {ownServer,fail} from '@/lib/auth';import {exec} from '@/lib/engine';
export async function GET(_:Request,{params}:{params:{id:string}}){try{const {row}=await ownServer(params.id);const s=await exec(row.nodeId,'stats',{uuid:row.uuid,players:true,kind:row.type});
 return NextResponse.json({state:s.state,cpu_absolute:s.cpu,memory_bytes:s.mem,memory_limit_bytes:(row.memory||1024)*1048576,disk_bytes:s.disk,network:{rx_bytes:s.rx,tx_bytes:s.tx},uptime:s.uptime,players:s.players||null,disk_limit_bytes:(row.disk||10240)*1048576})}catch(e:any){return fail(e)}}
