import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-[75vh] place-content-center gap-6 bg-sun px-5 text-center">
      <p className="font-heading text-8xl font-bold">404</p>
      <h1 className="headline">Page not found</h1>
      <p>This link may have changed. Try starting from the homepage.</p>
      <Button asChild className="mx-auto">
        <Link href="/">Back to home</Link>
      </Button>
    </div>
  );
}
