export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {getSettings,publicNodes} from '@/lib/store';
const SW:any={paper:1,purpur:1,fabric:1,forge:1,vanilla:1,bds:1};
export async function GET(){const s=await getSettings();const nodes:any[]=await publicNodes();
 if(nodes.filter(n=>n.kind==='local'||n.kind==='remote').length>1)nodes.push({id:'auto',label:'Auto',logo:'/grass.svg',location:'Best node by free memory',isDefault:false,kind:'auto'});
 const games=s.games.map(g=>({...g,logo:g.logo||'/grass.svg',softwares:g.softwares.map(x=>({...x,logo:x.logo||(SW[x.id]?'/sw/'+x.id+'.svg':'/grass.svg')}))}));
 return NextResponse.json({siteName:s.siteName,discordUrl:s.discordUrl,free:s.free,games,nodes})}
