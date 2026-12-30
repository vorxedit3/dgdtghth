import crypto from 'crypto';import {getAgentToken} from './store';
const h=(s:string)=>crypto.createHash('sha256').update(s).digest();
export async function agentOk(req:Request){const t=await getAgentToken();const got=(req.headers.get('authorization')||'').replace(/^Bearer /,'');return crypto.timingSafeEqual(h(got),h(t))}
