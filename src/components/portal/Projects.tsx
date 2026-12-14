import {prisma} from "@/lib/prisma"
import {Panel} from "./Panel"
export async function Projects({clientId,full=false}:{clientId:string;full?:boolean}){
const projects=await prisma.project.findMany({where:{clientId},orderBy:{updatedAt:"desc"}})
if(!projects.length)return <p>No projects assigned yet.</p>
return projects.map(p=><Panel key={p.id} title={p.title}>
<div className="flex justify-between font-semibold"><span>{p.status.replaceAll("_"," ")}</span>{p.progress}%</div>
<progress className="w-full accent-coral" aria-label={p.title} max={100} value={p.progress}/>
{full&&<><p className="whitespace-pre-wrap">{p.notes}</p>{p.files.filter(f=>/^https:\/\//i.test(f)).map((url,i)=><a key={i} className="block underline py-3" target="_blank" rel="noopener noreferrer" href={url}>Shared file {i+1} · {url.split("/")[2]}</a>)}</>}
</Panel>)
}
