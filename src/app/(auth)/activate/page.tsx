import {ActionForm} from "@/components/portal/ActionForm"
import {activate} from "@/actions/auth"
import {Input} from "@/components/ui/input"
import Link from "next/link"
const title="Set your password"
const description="Access your WebSpark360 client portal."
export const metadata={title,description,openGraph:{title,description},robots:{index:false}}
export default function Page(){return <main className="min-h-screen grid place-items-center p-5 bg-cream"><section className="max-w-md w-full p-6 space-y-5 rounded-card border-2 border-ink bg-white">
<Link href="/" className="font-heading text-xl">WebSpark360</Link><h1 className="text-3xl font-heading">{title}</h1>
<ActionForm action={activate} label="Save password" clear token>
<Input type="password" autoComplete="new-password" required minLength={8} maxLength={72} name="password" label="New password (8–72 characters)" />
</ActionForm>
<Link className="block underline py-3" href="/login">Sign in</Link></section></main>}
