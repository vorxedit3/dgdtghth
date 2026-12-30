export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {appCreds,dueServers,markSuspended} from '@/lib/store';import {suspendServer} from '@/lib/pterodactyl';import {exec} from '@/lib/engine';
export async function GET(req:Request){const sec=process.env.CRON_SECRET;if(!sec||req.headers.get('authorization')!=='Bearer '+sec)return NextResponse.json({error:'Unauthorized'},{status:401});
 const due=await dueServers();const done:any[]=[];for(const s of due){try{if(s.kind==='engine'){await exec(s.nodeId,'suspend',{uuid:s.uuid})}else{await suspendServer(await appCreds(s.nodeId),s.id)}await markSuspended(s.id);done.push(s.id)}catch(e:any){done.push({id:s.id,error:e.message})}}return NextResponse.json({checked:due.length,suspended:done})}
