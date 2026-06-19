"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { AuthGuard } from "@/components/auth/auth-guard";
import { useWorkspaceStore } from "@/store/workspace-store";

function AcceptInviteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const acceptInvite = useWorkspaceStore((s) => s.acceptInvite);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setError("Invalid invite link.");
      setLoading(false);
      return;
    }
    void acceptInvite(token)
      .then(() => router.replace("/dashboard"))
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to accept invite");
        setLoading(false);
      });
  }, [token, acceptInvite, router]);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
        {loading ? (
          <>
            <h1 className="text-xl font-semibold">Accepting invite...</h1>
            <p className="mt-2 text-sm text-zinc-600">Please wait.</p>
          </>
        ) : (
          <>
            <h1 className="text-xl font-semibold text-red-600">Invite failed</h1>
            <p className="mt-2 text-sm text-zinc-600">{error}</p>
            <button
              onClick={() => router.push("/dashboard")}
              className="mt-6 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white"
            >
              Go to dashboard
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <AuthGuard>
      <Suspense fallback={<p className="p-8 text-center text-sm">Loading...</p>}>
        <AcceptInviteContent />
      </Suspense>
    </AuthGuard>
  );
}
