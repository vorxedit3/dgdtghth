export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {ownServer,fail,HttpError} from '@/lib/auth';import {exec} from '@/lib/engine';
export async function POST(req:Request,{params}:{params:{id:string}}){try{const {row}=await ownServer(params.id);if(row.kind!=='engine')throw new Error('Files are available for servers hosted on BlazeNodes only');
 const b=await req.json();const op=String(b.op||'');if(!/^(fs|bk)\.[a-z]+$/.test(op))throw new Error('Bad operation');
 if(row.suspended&&!['fs.list','fs.read','fs.get','bk.list'].includes(op))throw new HttpError(403,'Server is suspended. Renew it first.');
 const rest={...b};delete rest.op;return NextResponse.json(await exec(row.nodeId,op,{...rest,uuid:row.uuid,kind:row.type}))}catch(e:any){return fail(e)}}
