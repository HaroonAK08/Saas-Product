"use client";

import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { useRouter } from "next/navigation";

import { useAuthStore } from "@/store/auth-store";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

export function GoogleSignInButton() {
  const router = useRouter();
  const googleLogin = useAuthStore((s) => s.googleLogin);

  if (!GOOGLE_CLIENT_ID) return null;

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={async (response) => {
            if (!response.credential) return;
            try {
              await googleLogin(response.credential);
              router.push("/dashboard");
            } catch {
              // parent form handles errors if needed
            }
          }}
          onError={() => undefined}
          theme="outline"
          size="large"
          width="320"
          text="continue_with"
        />
      </div>
    </GoogleOAuthProvider>
  );
}
