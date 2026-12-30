export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {setPassword} from '@/lib/store';import {requireUser,checkPw,hashPw,fail} from '@/lib/auth';
export async function POST(req:Request){try{const u=await requireUser();const b=await req.json();if(!checkPw(String(b.current||''),u.hash))throw new Error('Current password is wrong');const n=String(b.next||'');if(n.length<8)throw new Error('New password must be at least 8 characters');await setPassword(u.id,hashPw(n));return NextResponse.json({ok:true})}catch(e:any){return fail(e)}}
