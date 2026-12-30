export const dynamic='force-dynamic';
import {logStream} from '@/lib/local';import {agentOk} from '@/lib/agent';import {SSE} from '@/lib/engine';
export async function GET(req:Request){if(!(await agentOk(req)))return new Response('Unauthorized',{status:401});const u=new URL(req.url).searchParams.get('uuid')||'';return new Response(logStream(u,req.signal),{headers:SSE})}
