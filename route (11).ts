export const dynamic='force-dynamic';
import {ownServer,fail} from '@/lib/auth';import {logs} from '@/lib/engine';
export async function GET(req:Request,{params}:{params:{id:string}}){try{const {row}=await ownServer(params.id);if(row.kind!=='engine')return Response.json({error:'Not a local server'},{status:400});return await logs(row.nodeId,row.uuid,req.signal)}catch(e:any){return fail(e)}}
