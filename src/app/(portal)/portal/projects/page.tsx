import {requireRole} from "@/lib/auth"
import {Projects} from "@/components/portal/Projects"
export default async function Page(){const {user}=await requireRole(["CLIENT"]);return <div className="space-y-5"><h1 className="section-title">My projects</h1><Projects clientId={user.id} full/></div>}
