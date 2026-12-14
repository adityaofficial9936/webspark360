import {auth} from "@/lib/auth"
import {prisma} from "@/lib/prisma"
import {invoiceDetails} from "@/lib/billing"
import {idSchema} from "@/lib/quotation"
import {invoicePDF} from "@/lib/invoice-pdf"
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
const user=(await auth())?.user
if(!user||!["CLIENT","ADMIN","SALES"].includes(user.role))return new Response(null,{status:403})
const id=idSchema.safeParse((await params).id)
const invoice=id.success?await prisma.invoice.findFirst({where:{id:id.data,...(user.role==="CLIENT"?{clientId:user.id}:{})},include:invoiceDetails}):null
if(!invoice)return new Response(null,{status:404})
return new Response(new Uint8Array(await invoicePDF(invoice)),{headers:{"Content-Type":"application/pdf","Cache-Control":"private, no-store","Content-Disposition":'attachment; filename="invoice-'+invoice.id+'.pdf"'}})
}
