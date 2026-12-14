import {Select} from "@/components/ui/input"
import {prisma} from "@/lib/prisma"
export function Panel({title,children,id}:{title:string;children:React.ReactNode;id?:string}){return <section id={id} className="space-y-4 rounded-card border-2 border-ink bg-white p-4 sm:p-6 [overflow-wrap:anywhere]"><h2 className="font-heading text-2xl font-semibold">{title}</h2>{children}</section>}
export async function ClientSelect(){
const clients=await prisma.user.findMany({where:{role:"CLIENT",isActive:true},select:{name:true,email:true,id:true},orderBy:{name:"asc"}})
return <Select name="clientId" required label="Client"><option value="">Choose a client</option>{clients.map(c=><option key={c.id} value={c.id}>{c.name} · {c.email}</option>)}</Select>
}
