import {Document,Page,View,Text,Image as PDFImage,renderToBuffer} from "@react-pdf/renderer"
import {readFile} from "node:fs/promises"
import path from "node:path"
import type {Prisma} from "@prisma/client"
import type {invoiceDetails} from "./billing"
import {formatINR,dateLabel} from "./quotation"
import {Amount} from "./plans-pdf"
import {copy} from "./catalog"
export async function invoicePDF(i:Prisma.InvoiceGetPayload<{include:typeof invoiceDetails}>){
const site=await copy()
const logo=await readFile(path.join(process.cwd(),"public/logo/webspark360-logo.png"))
return renderToBuffer(<Document title={"Invoice "+i.id}>
<Page size="A4" style={{padding:44,fontSize:12,color:"#111111",lineHeight:1.55}}>
<View style={{flexDirection:"row",justifyContent:"space-between",alignItems:"center",borderBottom:"2 solid #111111",paddingBottom:12}}>
<PDFImage src={logo} style={{width:90,height:90}}/>
<View style={{textAlign:"right"}}><Text style={{fontSize:28,fontFamily:"Helvetica-Bold"}}>Invoice</Text><Text>{i.id}</Text><Text>Issued {dateLabel(i.createdAt)}</Text></View></View>
<View style={{marginVertical:30}}><Text style={{fontFamily:"Helvetica-Bold"}}>Billed to</Text><Text>{i.client.name}</Text><Text>{i.client.email}</Text></View>
<View style={{border:"2 solid #111111",borderRadius:12,padding:20,backgroundColor:"#fff7e6"}}>
<Text style={{fontSize:17}}>{i.project?.title || "WebSpark360 services"}</Text>
{i.milestone&&<Text>{i.milestone.quote.ref} · {i.milestone.label}</Text>}
<View style={{marginTop:24,flexDirection:"row",justifyContent:"space-between",padding:12,backgroundColor:"#ebbd6c",fontFamily:"Helvetica-Bold"}}><Text>Total (INR)</Text><Amount text={formatINR(i.amount)}/></View>
</View>
<View style={{marginTop:25}}><Text>Status · {i.status}</Text>
{i.paidAt?<Text>Received {dateLabel(i.paidAt)}</Text>:i.dueDate&&<Text>Due {dateLabel(i.dueDate)}</Text>}
{i.razorpayPaymentId&&<Text>Payment reference · {i.razorpayPaymentId}</Text>}</View>
<View style={{marginTop:55,borderTop:"4 solid #e8694a",paddingTop:12}}><Text>WebSpark360 · {site.email} · {site.phone}</Text></View>
</Page></Document>)
}
