export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {requireUser,fail} from '@/lib/auth';import {publicNodes,serversOf} from '@/lib/store';import {exec} from '@/lib/engine';
export async function GET(){try{await requireUser();const nodes=(await publicNodes()).filter((n:any)=>n.kind==='local'||n.kind==='remote');const all=await serversOf();
 const out=await Promise.all(nodes.map(async(n:any)=>{let specs:any=null;try{specs=await exec(n.id,'specs',{})}catch{}const mine=all.filter(x=>x.nodeId===n.id&&x.kind==='engine');return {id:n.id,label:n.label,logo:n.logo,location:n.location,kind:n.kind,online:!!specs,specs,servers:mine.length,allocMem:mine.reduce((a,x)=>a+(x.memory||0),0)}}));
 return NextResponse.json(out)}catch(e:any){return fail(e)}}
