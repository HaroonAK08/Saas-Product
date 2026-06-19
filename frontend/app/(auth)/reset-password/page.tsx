"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { AuthForm, AuthLink } from "@/components/auth/auth-form";
import { GuestGuard } from "@/components/auth/auth-guard";
import { resetPassword } from "@/lib/api/auth";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [done, setDone] = useState(false);

  if (!token) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm text-center">
        <p className="text-sm text-red-600">Invalid reset link.</p>
        <p className="mt-4 text-sm">
          <AuthLink href="/forgot-password">Request a new link</AuthLink>
        </p>
      </div>
    );
  }

  if (done) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm text-center">
        <h1 className="text-2xl font-semibold">Password updated</h1>
        <p className="mt-2 text-sm text-zinc-600">You can now sign in with your new password.</p>
        <button
          onClick={() => router.push("/login")}
          className="mt-6 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white"
        >
          Sign in
        </button>
      </div>
    );
  }

  return (
    <AuthForm
      title="Reset password"
      subtitle="Enter your new password"
      submitLabel="Update password"
      fields={[
        { name: "password", label: "New password", type: "password", placeholder: "Min. 8 characters" },
      ]}
      onSubmit={async (data) => {
        await resetPassword(token, data.password);
        setDone(true);
      }}
      footer={
        <p>
          <AuthLink href="/login">Back to sign in</AuthLink>
        </p>
      }
    />
  );
}

export default function ResetPasswordPage() {
  return (
    <GuestGuard>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading...</p>}>
        <ResetPasswordForm />
      </Suspense>
    </GuestGuard>
  );
}
