import {ProjectStatus} from "@prisma/client"
import {requireRole} from "@/lib/auth"
import {prisma} from "@/lib/prisma"
import {createProject,updateProject} from "@/actions/portal"
import {Panel,ClientSelect} from "@/components/portal/Panel"
import {ActionForm} from "@/components/portal/ActionForm"
import {Input,Select,Textarea} from "@/components/ui/input"
export default async function Page(){
await requireRole(["ADMIN","SALES","DEVELOPER"])
const projects=await prisma.project.findMany({include:{client:{select:{email:true}}},orderBy:{createdAt:"desc"}})
return <div className="space-y-5 max-w-4xl"><h1 className="section-title">Projects</h1>
<Panel title="Assign a project"><ActionForm action={createProject} clear label="Create project"><Input name="title" required label="Project title"/><ClientSelect/></ActionForm></Panel>
{projects.map(p=><Panel key={p.id} title={p.title}><p>{p.client.email}</p><ActionForm action={updateProject} label="Save project">
<input name="id" type="hidden" value={p.id}/>
<div className="grid gap-4 sm:grid-cols-2"><Select label="Status" name="status" defaultValue={p.status}>{Object.values(ProjectStatus).map(s=><option key={s} value={s}>{s.replaceAll("_"," ")}</option>)}</Select>
<Input label="Progress (%)" type="number" required min={0} max={100} name="progress" defaultValue={p.progress}/></div>
<Textarea label="Notes visible to client" name="notes" defaultValue={p.notes||""}/>
<Textarea label="Shared files · one HTTPS link per line" name="files" defaultValue={p.files.join("\n")}/>
<p className="text-sm">Grant this client access on the file host before sharing.</p>
</ActionForm></Panel>)}</div>}
