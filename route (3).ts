export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {appCreds,removeServer,renameServer} from '@/lib/store';import {deleteServer} from '@/lib/pterodactyl';import {ownServer,fail} from '@/lib/auth';import {exec} from '@/lib/engine';
export async function PATCH(req:Request,{params}:{params:{id:string}}){try{const {row}=await ownServer(params.id);const b=await req.json();const name=String(b.name||'').trim().slice(0,40);if(!name)throw new Error('Name cannot be empty');await renameServer(row.id,name);return NextResponse.json({ok:true})}catch(e:any){return fail(e)}}
export async function DELETE(_:Request,{params}:{params:{id:string}}){try{const {row}=await ownServer(params.id);
 if(row.kind==='engine'){try{await exec(row.nodeId,'delete',{uuid:row.uuid})}catch{}}else{try{await deleteServer(await appCreds(row.nodeId),row.id)}catch(e:any){if(e.status!==404)throw e}}
 await removeServer(row.id);return NextResponse.json({ok:true})}catch(e:any){return fail(e)}}
