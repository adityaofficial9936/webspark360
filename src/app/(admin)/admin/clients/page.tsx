import {requireRole} from "@/lib/auth"
import {prisma} from "@/lib/prisma"
import {manageClient} from "@/actions/portal"
import {Panel} from "@/components/portal/Panel"
import {ActionForm} from "@/components/portal/ActionForm"
import {Input} from "@/components/ui/input"
export default async function Page(){
await requireRole(["ADMIN","SALES"])
const clients=await prisma.user.findMany({where:{role:"CLIENT"},orderBy:{name:"asc"},include:{_count:{select:{projects:true,invoices:true,tickets:true}}}})
return <div className="space-y-5 max-w-5xl"><h1 className="section-title">Clients</h1>
<Panel title="Invite a client"><ActionForm action={manageClient} clear label="Send invitation"><div className="grid gap-4 sm:grid-cols-2"><Input name="name" label="Full name" required minLength={2}/><Input name="email" type="email" label="Email" required/></div></ActionForm></Panel>
<div className="grid xl:grid-cols-2 gap-4">{clients.map(c=><Panel key={c.id} title={c.name}><p>{c.email} · {!c.isActive?"Disabled":c.verifiedAt?"Active":"Awaiting activation"}</p><p>{c._count.projects} projects · {c._count.invoices} invoices · {c._count.tickets} tickets</p>{c.isActive&&<ActionForm action={manageClient} label={c.verifiedAt?"Email password reset":"Resend invitation"}><input type="hidden" name="id" value={c.id}/></ActionForm>}</Panel>)}</div></div>}
