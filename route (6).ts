export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {ownServer,fail,HttpError} from '@/lib/auth';import {exec} from '@/lib/engine';
export async function POST(req:Request,{params}:{params:{id:string}}){try{const {row}=await ownServer(params.id);if(row.suspended)throw new HttpError(403,'Server is suspended. Renew it first.');const b=await req.json();return NextResponse.json(await exec(row.nodeId,'command',{uuid:row.uuid,cmd:String(b.command||''),kind:row.type}))}catch(e:any){return fail(e)}}
