"use client";

import { useState } from "react";
import { Mail } from "lucide-react";

import { AuthForm, AuthLink } from "@/components/auth/auth-form";
import { GuestGuard } from "@/components/auth/auth-guard";
import { forgotPassword } from "@/lib/api/auth";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);

  return (
    <GuestGuard>
      {sent ? (
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-light text-brand">
            <Mail className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-2xl font-semibold">Check your email</h1>
          <p className="mt-2 text-sm text-muted">
            If an account exists, we sent a password reset link. In development,
            check the backend console for the link.
          </p>
          <p className="mt-8 text-sm">
            <AuthLink href="/login">Back to sign in</AuthLink>
          </p>
        </div>
      ) : (
        <AuthForm
          title="Forgot password"
          subtitle="We'll send you a reset link"
          submitLabel="Send reset link"
          fields={[
            { name: "email", label: "Email", type: "email", placeholder: "you@company.com" },
          ]}
          onSubmit={async (data) => {
            await forgotPassword(data.email);
            setSent(true);
          }}
          footer={
            <p>
              <AuthLink href="/login">Back to sign in</AuthLink>
            </p>
          }
        />
      )}
    </GuestGuard>
  );
}
