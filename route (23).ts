export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {localOp} from '@/lib/local';import {agentOk} from '@/lib/agent';
export async function POST(req:Request){try{if(!(await agentOk(req)))return NextResponse.json({error:'Unauthorized'},{status:401});const b=await req.json();return NextResponse.json(await localOp(String(b.op),b.args||{}))}catch(e:any){return NextResponse.json({error:e.message||'Error'},{status:400})}}
