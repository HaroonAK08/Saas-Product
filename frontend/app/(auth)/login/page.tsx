"use client";

import { useRouter } from "next/navigation";

import { AuthForm, AuthLink } from "@/components/auth/auth-form";
import { GoogleSignInButton } from "@/components/auth/google-sign-in";
import { GuestGuard } from "@/components/auth/auth-guard";
import { useAuthStore } from "@/store/auth-store";

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  return (
    <GuestGuard>
      <div className="space-y-6">
        <AuthForm
          title="Welcome back"
          subtitle="Sign in to your DevSprint workspace"
          submitLabel="Sign in"
          fields={[
            { name: "email", label: "Email", type: "email", placeholder: "you@company.com" },
            { name: "password", label: "Password", type: "password", placeholder: "••••••••" },
          ]}
          onSubmit={async (data) => {
            await login(data.email, data.password);
            router.push("/dashboard");
          }}
          footer={
            <>
              <p>
                No account? <AuthLink href="/register">Create one</AuthLink>
              </p>
              <p className="mt-2">
                <AuthLink href="/forgot-password">Forgot password?</AuthLink>
              </p>
            </>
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
