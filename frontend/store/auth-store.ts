import { create } from "zustand";
import { persist } from "zustand/middleware";

import * as authApi from "@/lib/api/auth";
import { setAccessToken } from "@/lib/api/client";
import {
  clearAuthCookies,
  getRefreshTokenFromCookie,
  syncAuthCookies,
} from "@/lib/auth/cookies";
import type { User } from "@/lib/types/auth";

type AuthState = {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isHydrated: boolean;
  setHydrated: () => void;
  setSession: (user: User, access: string, refresh: string) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  googleLogin: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isHydrated: false,
      setHydrated: () => set({ isHydrated: true }),

      setSession: (user, access, refresh) => {
        setAccessToken(access);
        syncAuthCookies(access, refresh);
        set({ user, accessToken: access, refreshToken: refresh });
      },

      login: async (email, password) => {
        const data = await authApi.login({ email, password });
        get().setSession(data.user, data.tokens.access, data.tokens.refresh);
      },

      register: async (name, email, password) => {
        const data = await authApi.register({ name, email, password });
        get().setSession(data.user, data.tokens.access, data.tokens.refresh);
      },

      googleLogin: async (idToken) => {
        const data = await authApi.googleAuth(idToken);
        get().setSession(data.user, data.tokens.access, data.tokens.refresh);
      },

      logout: async () => {
        const refresh = get().refreshToken ?? getRefreshTokenFromCookie();
        if (refresh) {
          try {
            await authApi.logout(refresh);
          } catch {
            // ignore logout errors
          }
        }
        setAccessToken(null);
        clearAuthCookies();
        set({ user: null, accessToken: null, refreshToken: null });
        const { useWorkspaceStore } = await import("@/store/workspace-store");
        useWorkspaceStore.getState().reset();
      },

      restoreSession: async () => {
        const { accessToken, refreshToken } = get();
        if (accessToken) setAccessToken(accessToken);
        if (refreshToken) syncAuthCookies(accessToken ?? "", refreshToken);

        if (!accessToken && !refreshToken) return;

        try {
          const user = await authApi.fetchMe();
          set({ user });
        } catch {
          set({ user: null, accessToken: null, refreshToken: null });
          setAccessToken(null);
          clearAuthCookies();
        }
      },
    }),
    {
      name: "devsprint-auth",
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.accessToken) setAccessToken(state.accessToken);
      },
    },
  ),
);
