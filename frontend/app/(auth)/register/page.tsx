"use client";

import { useRouter } from "next/navigation";

import { AuthForm, AuthLink } from "@/components/auth/auth-form";
import { GoogleSignInButton } from "@/components/auth/google-sign-in";
import { GuestGuard } from "@/components/auth/auth-guard";
import { useAuthStore } from "@/store/auth-store";

export default function RegisterPage() {
  const router = useRouter();
  const register = useAuthStore((s) => s.register);

  return (
    <GuestGuard>
      <div className="space-y-6">
        <AuthForm
          title="Create account"
          subtitle="Start your DevSprint workspace in minutes"
          submitLabel="Create account"
          fields={[
            { name: "name", label: "Full name", placeholder: "Jane Doe" },
            { name: "email", label: "Email", type: "email", placeholder: "you@company.com" },
            { name: "password", label: "Password", type: "password", placeholder: "Min. 8 characters" },
          ]}
          onSubmit={async (data) => {
            await register(data.name, data.email, data.password);
            router.push("/dashboard");
          }}
          footer={
            <p>
              Already have an account? <AuthLink href="/login">Sign in</AuthLink>
            </p>
          }
        />
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted">Or continue with</span>
          </div>
        </div>
        <GoogleSignInButton />
      </div>
    </GuestGuard>
  );
}
