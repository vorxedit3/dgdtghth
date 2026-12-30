export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {listUsers,setAdmin} from '@/lib/store';import {requireAdmin,fail} from '@/lib/auth';
export async function GET(){try{await requireAdmin();return NextResponse.json(await listUsers())}catch(e:any){return fail(e)}}
export async function PATCH(req:Request){try{const me=await requireAdmin();const b=await req.json();if(b.id===me.id&&!b.isAdmin)throw new Error('You cannot remove your own admin access');await setAdmin(b.id,!!b.isAdmin);return NextResponse.json({ok:true})}catch(e:any){return fail(e)}}
