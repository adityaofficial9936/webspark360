import {createHash,randomBytes} from "node:crypto"
import {prisma} from "./prisma"
import {notify} from "./email"
import type {User} from "@prisma/client"
export const digest=(token:string)=>createHash("sha256").update(token).digest("hex")
export async function clientAccount(email:string,name:string,phone?:string){
const account=await prisma.user.upsert({where:{email},update:{},create:{email,name,phone,role:"CLIENT",passwordHash:"!"}})
return account.role==="CLIENT" && account.isActive?account:null
}
export async function invite(client:User){
if(!process.env.RESEND_API_KEY)return false
const token=randomBytes(32).toString("hex")
const link=await prisma.clientInvite.create({data:{digest:digest(token),clientId:client.id,expiresAt:new Date(Date.now()+86400000)}})
const sent=await notify(client.email,client.verifiedAt?"Set a new portal password":"Welcome to WebSpark360","Hi "+client.name+",\n\nUse this single-use link within 24 hours to set your password and access your quotations, projects and invoices. If you didn’t request access, ignore this message.","/activate#"+token,"welcome-"+link.digest)
if(!sent)await prisma.clientInvite.deleteMany({where:{digest:link.digest}})
return sent
}
