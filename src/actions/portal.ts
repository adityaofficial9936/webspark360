"use server"
import {z} from "zod"
import {ProjectStatus,TicketStatus,TicketPriority} from "@prisma/client"
import {revalidatePath} from "next/cache"
import {requireRole} from "@/lib/auth"
import {prisma} from "@/lib/prisma"
import {clientAccount, invite} from "@/lib/clients"
import {idSchema as id} from "@/lib/quotation"
import {notify} from "@/lib/email"
import {invoiceMail,acceptedMail} from "@/lib/billing"

const staff=["ADMIN","SALES","DEVELOPER"] as const
const invalid={error:"Check the fields and try again."}
const stale={error:"Record unavailable or already updated. Refresh and try again."}
const body=z.string().trim().min(1).max(6000)
function done(message="Changes saved."){
revalidatePath("/portal","layout")
revalidatePath("/admin","layout")
return {message}
}
export async function manageClient(data:FormData){
await requireRole(["ADMIN","SALES"])
const result=z.union([z.object({id}),z.object({name:z.string().trim().min(2).max(100),email:z.email().toLowerCase()})]).safeParse(Object.fromEntries(data))
if(!result.success)return invalid
const fields=result.data
const client="id" in fields?await prisma.user.findFirst({where:{id:fields.id,role:"CLIENT",isActive:true}}):await clientAccount(fields.email,fields.name)
if(!client)return stale
return done(await invite(client)?"Setup link emailed.":"Client saved. Email unavailable. Check Resend and retry the invitation.")
}
export async function acceptQuote(data:FormData){
const {user}=await requireRole(["CLIENT"])
const result=z.object({id,acceptedName:z.string().trim().min(2).max(120)}).safeParse(Object.fromEntries(data))
if(!result.success)return invalid
const now=new Date()
const [quote]=await prisma.quote.updateManyAndReturn({where:{id:result.data.id,clientId:user.id,status:"SENT",validUntil:{gte:now}},data:{acceptedName:result.data.acceptedName,status:"ACCEPTED",decidedAt:now}})
if(!quote)return stale
await acceptedMail(quote)
return done("Quotation accepted.")
}
async function activeClient(clientId:string){
return prisma.user.findFirst({where:{id:clientId,role:"CLIENT",isActive:true},select:{email:true}})
}
export async function createProject(data:FormData){
await requireRole([...staff])
const result=z.object({clientId:id,title:z.string().trim().min(2).max(180)}).safeParse(Object.fromEntries(data))
if(!result.success||!await activeClient(result.data.clientId))return invalid
await prisma.project.create({data:{...result.data,files:[]}})
return done("Project assigned.")
}
export async function updateProject(data:FormData){
await requireRole([...staff])
const result=z.object({id,status:z.enum(ProjectStatus),progress:z.coerce.number().int().min(0).max(100),notes:z.string().trim().max(30000),files:z.string().transform(s=>s.split("\n").map(line=>line.trim()).filter(Boolean)).pipe(z.array(z.url({protocol:/^https$/}).max(2048)).max(50))}).safeParse(Object.fromEntries(data))
if(!result.success)return {error:"Check progress and enter one HTTPS link per line."}
const {id:project,...fields}=result.data
await prisma.project.update({where:{id:project},data:fields})
return done()
}
export async function createInvoice(data:FormData){
await requireRole(["ADMIN","SALES"])
const result=z.object({clientId:id,amount:z.coerce.number().int().min(1).max(2147483647),dueDate:z.union([z.iso.date(),z.literal("")])}).safeParse(Object.fromEntries(data))
if(!result.success)return invalid
const {clientId,amount,dueDate}=result.data
const client=await activeClient(clientId)
if(!client)return stale
const invoice=await prisma.invoice.create({data:{clientId,amount,dueDate:dueDate?new Date(dueDate):null}})
return done(await invoiceMail(invoice,client.email)?"Invoice emailed.":"Invoice created. Email unavailable.")
}
export async function markPaid(data:FormData){
await requireRole(["ADMIN"])
const result=id.safeParse(data.get("id"))
if(!result.success)return invalid
const [invoice]=await prisma.invoice.updateManyAndReturn({where:{id:result.data,status:"PENDING",razorpayOrderId:null},data:{status:"PAID",paidAt:new Date()},include:{client:{select:{email:true}}}})
if(!invoice)return stale
return done(await invoiceMail(invoice,invoice.client.email)?"Receipt emailed.":"Paid. Receipt email unavailable.")
}
export async function openTicket(data:FormData){
const {user}=await requireRole(["CLIENT"])
const result=z.object({subject:z.string().trim().min(2).max(160),message:body,priority:z.enum(TicketPriority)}).safeParse(Object.fromEntries(data))
if(!result.success)return invalid
await prisma.ticket.create({data:{...result.data,clientId:user.id}})
return done("Ticket opened.")
}
export async function changeStatus(data:FormData){
await requireRole([...staff])
const result=z.object({id,status:z.enum(TicketStatus)}).safeParse(Object.fromEntries(data))
if(!result.success)return invalid
await prisma.ticket.update({where:{id:result.data.id},data:{status:result.data.status}})
return done()
}
export async function reply(data:FormData){
const {user}=await requireRole([...staff,"CLIENT"])
const result=z.object({id,body}).safeParse(Object.fromEntries(data))
if(!result.success)return invalid
const team=user.role!=="CLIENT"
const message=await prisma.$transaction(async tx=>{
const [ticket]=await tx.ticket.updateManyAndReturn({where:{id:result.data.id,...(team?{}:{clientId:user.id}),status:{not:"CLOSED"}},data:{status:team?"IN_PROGRESS":"OPEN"},include:{client:{select:{email:true}}}})
if(!ticket)return null
const entry=await tx.ticketMessage.create({data:{ticketId:ticket.id,authorId:user.id,author:user.name||"Support",staff:team,body:result.data.body}})
return {ticket,entry}
},{timeout:15000})
if(!message)return stale
const {ticket,entry}=message
await notify(team?ticket.client.email:null,"Ticket reply",ticket.subject+"\n\n"+entry.author+"\n"+entry.body,(team?"/portal":"/admin")+"/tickets#"+ticket.id,"reply-"+entry.id)
return done("Reply posted.")
}
