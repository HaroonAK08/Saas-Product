import { apiFetch } from "@/lib/api/client";
import type { AuthResponse, User } from "@/lib/types/auth";

export async function register(input: {
  email: string;
  name: string;
  password: string;
}) {
  return apiFetch<AuthResponse>("/api/v1/auth/register/", {
    method: "POST",
    body: JSON.stringify(input),
    skipAuth: true,
  });
}

export async function login(input: { email: string; password: string }) {
  return apiFetch<AuthResponse>("/api/v1/auth/login/", {
    method: "POST",
    body: JSON.stringify(input),
    skipAuth: true,
  });
}

export async function logout(refresh: string) {
  return apiFetch<{ detail: string }>("/api/v1/auth/logout/", {
    method: "POST",
    body: JSON.stringify({ refresh }),
  });
}

export async function fetchMe() {
  return apiFetch<User>("/api/v1/auth/me/");
}

export async function forgotPassword(email: string) {
  return apiFetch<{ detail: string }>("/api/v1/auth/forgot-password/", {
    method: "POST",
    body: JSON.stringify({ email }),
    skipAuth: true,
  });
}

export async function resetPassword(token: string, password: string) {
  return apiFetch<{ detail: string }>("/api/v1/auth/reset-password/", {
    method: "POST",
    body: JSON.stringify({ token, password }),
    skipAuth: true,
  });
}

export async function googleAuth(idToken: string) {
  return apiFetch<AuthResponse>("/api/v1/auth/google/", {
    method: "POST",
    body: JSON.stringify({ id_token: idToken }),
    skipAuth: true,
  });
}
