import type {Invoice,Quote} from "@prisma/client"
import {notify} from "./email"
import {formatINR,dateLabel} from "./quotation"

export const invoiceDetails={
client:{select:{name:true,email:true}},project:{select:{title:true}},
milestone:{select:{label:true,quote:{select:{ref:true}}}}
} as const
export function invoiceMail(invoice:Invoice,email:string){
const paid=invoice.status==="PAID"
return notify(email,paid?"Payment receipt":"Invoice created",
"Invoice "+invoice.id+"\n"+(paid?"Received ":"Amount due ")+formatINR(invoice.amount)+(invoice.paidAt?" on "+dateLabel(invoice.paidAt):invoice.dueDate?" by "+dateLabel(invoice.dueDate):"")+(invoice.razorpayPaymentId?"\nPayment reference "+invoice.razorpayPaymentId:"")+"\n\nDownload your copy from the portal.","/portal/invoices",invoice.status+"-"+invoice.id)
}
export async function acceptedMail(q:Quote){
const body=q.ref+" · "+q.planName+"\n"+formatINR(q.total)+"\n"+(q.acceptedName?"Accepted by "+q.acceptedName:"Acceptance recorded by WebSpark360")
await Promise.all([notify(q.email,"Quotation accepted",body,"/portal/quotes","accepted-"+q.id),notify(null,"Quotation accepted",body,"/admin/quotes/"+q.id,"decision-"+q.id)])
}
