import {requireRole} from "@/lib/auth"
import {prisma} from "@/lib/prisma"
import Link from "next/link"
import {Projects} from "@/components/portal/Projects"
import {formatINR} from "@/lib/quotation"
export default async function Page(){
const {user}=await requireRole(["CLIENT"])
const clientId=user.id
const [invoices,tickets,quotes]=await Promise.all([
prisma.invoice.aggregate({where:{clientId,status:"PENDING"},_count:true,_sum:{amount:true}}),
prisma.ticket.count({where:{clientId,status:{in:["OPEN","IN_PROGRESS"]}}}),
prisma.quote.count({where:{clientId,status:"SENT",validUntil:{gte:new Date()}}})
])
return <div className="space-y-6"><h1 className="section-title">Welcome, {user.name}</h1>
<div className="grid gap-4 lg:grid-cols-3">
{[["quotes","Quotations to review",quotes],["invoices","Pending invoices · "+invoices._count,formatINR(invoices._sum.amount||0)],["tickets","Open tickets",tickets]].map(([path,title,value])=><Link key={path} className="rounded-card border-2 border-ink p-5 bg-white hover:bg-sun first:bg-sun" href={"/portal/"+path}><span className="font-semibold">{title} ↗</span><strong className="block font-heading text-3xl">{value}</strong></Link>)}
</div><Link className="inline-block py-3 underline font-semibold" href="/portal/projects">Projects and files →</Link><Projects clientId={clientId}/></div>}
