export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {getSettings,saveSettings,getAgentToken} from '@/lib/store';import {requireAdmin,fail} from '@/lib/auth';
export async function GET(){try{await requireAdmin();await getAgentToken();return NextResponse.json(await getSettings())}catch(e:any){return fail(e)}}
export async function PUT(req:Request){try{await requireAdmin();const b=await req.json();delete b.agentToken;return NextResponse.json(await saveSettings(b))}catch(e:any){return fail(e)}}
