"use client"
import {useState} from "react"
import {Button} from "@/components/ui/button"
type Result={error?:string;message?:string}
export function ActionForm({action,label,children,token=false,clear=false}:{action:(data:FormData)=>Promise<Result>;label:string;children?:React.ReactNode;token?:boolean;clear?:boolean}){
const [pending,setPending]=useState(false)
const [state,setState]=useState<Result>({})
return <form className="space-y-4" onSubmit={async event=>{
event.preventDefault()
const form=event.currentTarget
const data=new FormData(form)
if(token)data.set("token",location.hash.slice(1))
setPending(true);setState({})
try{const result=await action(data);setState(result)
if(!result.error){if(clear)form.reset();if(token)history.replaceState(null,"",location.pathname)}
}catch{setState({error:"Unable to confirm. Refresh to check the current status."})}finally{setPending(false)}
}}>
{children}
<Button type="submit" disabled={pending}>{pending?"Saving…":label}</Button>
{state.error?<p role="alert" className="font-semibold text-coral-dark">{state.error}</p>:<p role="status" className="empty:hidden">{state.message}</p>}
</form>
}
