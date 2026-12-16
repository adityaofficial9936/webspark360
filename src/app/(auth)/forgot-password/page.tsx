import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-12">
      <div className="w-full max-w-md rounded-[28px] bg-surface p-8 text-center">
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
        <span className="eyebrow mt-4 block">ACCOUNT RECOVERY</span>
        <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink">
          Reset your password
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Please contact{" "}
          <a
            href="mailto:hello@webspark360.com"
            className="font-semibold text-ink underline underline-offset-4 hover:opacity-75"
          >
            hello@webspark360.com
          </a>{" "}
          from your registered email address and our team will reset your password.
        </p>
        <div className="mt-6">
          <Link
            href="/login"
            className="pill pill-ink px-5 py-2.5 text-xs font-semibold"
          >
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
