import {z} from "zod"
import {auth} from "@/lib/auth"
import {prisma} from "@/lib/prisma"
import {testKeys,razorpay,failure,verifyRazorpaySignature} from "@/lib/razorpay"
import {invoiceMail} from "@/lib/billing"
import {idSchema} from "@/lib/quotation"

export async function POST(req:Request){
const user=(await auth())?.user
if(user?.role!=="CLIENT")return failure(403,"Client sign-in required.")
const parsed=z.object({invoiceId:idSchema,razorpay_order_id:idSchema,razorpay_payment_id:z.string().max(80).regex(/^pay_[a-zA-Z0-9]+$/),razorpay_signature:z.string().length(64)}).safeParse(await req.json().catch(()=>null))
if(!parsed.success)return failure(400,"Invalid payment.")
const {invoiceId:id,razorpay_payment_id:payment,razorpay_order_id:order,razorpay_signature:signature}=parsed.data
const where={id,clientId:user.id}
const invoice=await prisma.invoice.findFirst({where})
if(!invoice)return failure(404,"Invoice unavailable.")
if(!testKeys())return failure(503,"Test checkout is unavailable.")
if(invoice.razorpayOrderId!==order || !verifyRazorpaySignature(invoice.razorpayOrderId,payment,signature))return failure(400,"Payment mismatch.")
if(invoice.status==="PAID"&&invoice.razorpayPaymentId===payment)return Response.json({success:true})
if(invoice.status!=="PENDING")return failure(409,"Invoice unavailable.")
try{
const charge=await razorpay("payments/"+payment)
if(charge.id!==payment||charge.order_id!==order||charge.amount!==invoice.amount*100||charge.currency!=="INR"||charge.status!=="captured"||charge.captured!==true)return failure(409,"Capture unconfirmed.")
}catch{return failure(502,"Unable to verify payment.")}
const [paid]=await prisma.invoice.updateManyAndReturn({where:{...where,status:"PENDING",razorpayOrderId:order,amount:invoice.amount},data:{status:"PAID",razorpayPaymentId:payment,paidAt:new Date()}})
if(!paid)return failure(409,"Invoice updated. Refresh to confirm.")
await invoiceMail(paid,user.email!)
return Response.json({success:true})
}
