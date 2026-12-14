import {createHmac,timingSafeEqual} from "node:crypto"
export function testKeys(){
const id=process.env.RAZORPAY_KEY_ID,secret=process.env.RAZORPAY_KEY_SECRET
if(!id?.startsWith("rzp_test_")||!secret)return null
return {id,secret}
}
export async function razorpay(path:string,body?:object){
const keys=testKeys()
if(!keys)throw Error("Test keys unavailable")
const response=await fetch("https://api.razorpay.com/v1/"+path,{method:body?"POST":"GET",headers:{Authorization:"Basic "+Buffer.from(keys.id+":"+keys.secret).toString("base64"),"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store",signal:AbortSignal.timeout(10000)})
if(!response.ok)throw Error("Payment service unavailable")
return response.json()
}
export function verifyRazorpaySignature(order:string,payment:string,signature:string){
const keys=testKeys()
if(!keys||!/^[a-f0-9]{64}$/.test(signature))return false
return timingSafeEqual(createHmac("sha256",keys.secret).update(order+"|"+payment).digest(),Buffer.from(signature,"hex"))
}
export function failure(status:number,error:string){
return Response.json({error},{status})
}
