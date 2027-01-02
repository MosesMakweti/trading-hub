import Link from "next/link";
import { Suspense } from "react";

import { LoginForm } from "./login-form";

// The callback URL is client-only. Reserve the two control rows and submit
// action while it resolves so the centered panel stays in place.
function PendingForm() {
  return (
    <div aria-hidden="true" className="space-y-4">
      {["email", "password"].map((field) => (
        <div key={field} className="space-y-2">
          <div className="h-3.5 w-16 rounded bg-muted" />
          <div className="h-[var(--spacing-control-lg)] rounded-[var(--inset-radius)] bg-muted" />
        </div>
      ))}
      <div className="h-11 rounded-[var(--inset-radius)] bg-muted" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-muted-foreground">Log in to your Traditorium desk.</p>
      </div>
      <Suspense fallback={<PendingForm />}>
        <LoginForm />
      </Suspense>
      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-primary underline-offset-4 hover:underline">
          Create one
        </Link>
      </p>
    </div>
  );
}
