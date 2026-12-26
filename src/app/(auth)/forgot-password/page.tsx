import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-coolgray px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm text-center">
        <Link href="/" className="inline-flex items-center justify-center">
          <BrandLogo tone="dark" />
        </Link>
        <h1 className="mt-4 text-xl font-semibold text-navy">Reset your password</h1>
        <p className="mt-2 text-sm text-slate-600">
          Please contact{" "}
          <a href="mailto:hello@webspark360.com" className="text-electric hover:underline">
            hello@webspark360.com
          </a>{" "}
          from your registered email address and our team will reset your password.
        </p>
        <div className="mt-6">
          <Link href="/login" className="text-sm font-medium text-electric hover:underline">
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
