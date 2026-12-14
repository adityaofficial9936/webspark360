import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-coolgray px-4 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-orange">404</p>
      <h1 className="mt-2 text-3xl font-bold text-navy sm:text-4xl">Page not found</h1>
      <p className="mt-3 max-w-md text-sm text-slate-600">
        The page you are looking for does not exist or has been moved.
      </p>
      <Button asChild className="mt-6 bg-electric text-white hover:bg-electric/90">
        <Link href="/">Back to Home</Link>
      </Button>
    </div>
  );
}
