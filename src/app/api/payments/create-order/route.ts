import {z} from "zod"
import {auth} from "@/lib/auth"
import {prisma} from "@/lib/prisma"
import {testKeys,razorpay,failure} from "@/lib/razorpay"
import {idSchema} from "@/lib/quotation"

export async function POST(req:Request){
const user=(await auth())?.user
if(user?.role!=="CLIENT")return failure(403,"Client sign-in required.")
const parsed=z.object({invoiceId:idSchema}).safeParse(await req.json().catch(()=>null))
if(!parsed.success)return failure(400,"Invalid invoice.")
const where={id:parsed.data.invoiceId,clientId:user.id,status:"PENDING" as const}
const invoice=await prisma.invoice.findFirst({where})
if(!invoice)return failure(404,"Pending invoice unavailable.")
const keys=testKeys()
if(!keys)return failure(503,"Test checkout is unavailable.")
const amount=invoice.amount*100
const currency="INR"
let orderId=invoice.razorpayOrderId
if(!orderId){
try{
const order=await razorpay("orders",{amount,currency,receipt:invoice.id})
if(!/^order_[A-Za-z0-9]+$/.test(order.id)||order.amount!==amount||order.currency!==currency)throw Error()
const result=await prisma.invoice.updateMany({where:{...where,amount:invoice.amount,razorpayOrderId:null},data:{razorpayOrderId:order.id}})
if(!result.count)return failure(409,"Invoice updated. Please retry.")
orderId=order.id
}catch{return failure(502,"Could not create a test order.")}
}
return Response.json({orderId,amount,currency,keyId:keys.id})
}
