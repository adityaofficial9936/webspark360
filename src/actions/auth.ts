"use server"
import bcrypt from "bcryptjs"
import {z} from "zod"
import {prisma} from "@/lib/prisma"
import {clientAccount,digest,invite} from "@/lib/clients"

export async function registerClient(form:FormData){
const parsed=z.object({name:z.string().trim().min(2).max(100),email:z.email().toLowerCase(),phone:z.string().max(30)}).safeParse(Object.fromEntries(form))
if(!parsed.success)return {error:"Check your name, email and phone."}
if(!process.env.RESEND_API_KEY)return {error:"Email setup is unavailable. Please contact WebSpark360."}
const {email,name,phone}=parsed.data
const client=await clientAccount(email,name,phone)
if(client&&!client.verifiedAt && !await prisma.clientInvite.count({where:{clientId:client.id,createdAt:{gt:new Date(Date.now()-900000)}}}))await invite(client)
return {message:"If your account needs activation, check your email for a setup link. Otherwise, sign in."}
}

export async function activate(form:FormData){
const parsed=z.object({token:z.string().regex(/^[a-f0-9]{64}$/),password:z.string().min(8).refine(p=>Buffer.byteLength(p)<=72)}).safeParse(Object.fromEntries(form))
const error="Check your setup link and password or request a new link."
if(!parsed.success)return {error}
const key=digest(parsed.data.token)
const link=await prisma.clientInvite.findUnique({where:{digest:key}})
if(!link||link.expiresAt<=new Date())return {error}
const passwordHash=await bcrypt.hash(parsed.data.password,12)
try{
await prisma.$transaction(async tx=>{
await tx.clientInvite.delete({where:{digest:key,expiresAt:{gt:new Date()}}})
const user=await tx.user.update({where:{id:link.clientId,role:"CLIENT",isActive:true},data:{verifiedAt:new Date(),passwordHash,accessVersion:{increment:1}}})
await tx.clientInvite.deleteMany({where:{clientId:user.id}})
await tx.quote.updateMany({where:{clientId:null,email:user.email,sentAt:{not:null}},data:{clientId:user.id}})
},{timeout:15000})
}catch{return {error}}
return {message:"Password saved. Sign in to open your portal."}
}
