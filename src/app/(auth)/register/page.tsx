import { ActionForm } from "@/components/portal/ActionForm";
import { registerClient } from "@/actions/auth";
import { Input } from "@/components/ui/input";
import Link from "next/link";

const title = "Create a client account";
const description = "Access your WebSpark360 client portal.";
export const metadata = {
  title,
  description,
  openGraph: { title, description },
  robots: { index: false },
};

export default function Page() {
  return (
    <main className="grid min-h-screen place-items-center bg-paper px-4 py-12">
      <section className="w-full max-w-md space-y-5 rounded-[28px] bg-surface p-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-heading text-xl font-extrabold tracking-[-0.04em] text-ink"
          >
            <span>WebSpark360</span>
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--accent)" }}
            />
          </Link>
          <span className="eyebrow mt-4 block">CLIENT ONBOARDING</span>
          <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink">
            {title}
          </h1>
        </div>

        <ActionForm action={registerClient} label="Email setup link" clear>
          <Input required minLength={2} name="name" label="Full name" />
          <Input required type="email" name="email" label="Email" />
          <Input name="phone" label="Phone (optional)" />
        </ActionForm>

        <Link
          className="inline-block font-mono text-xs text-muted underline underline-offset-4 hover:text-ink"
          href="/login"
        >
          Already have an account? Sign in →
        </Link>
      </section>
    </main>
  );
}
