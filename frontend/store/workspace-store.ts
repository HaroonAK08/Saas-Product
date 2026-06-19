import { create } from "zustand";
import { persist } from "zustand/middleware";

import * as workspacesApi from "@/lib/api/workspaces";
import { setWorkspaceHeader } from "@/lib/api/client";
import type { Workspace, WorkspaceMember, WorkspaceRole } from "@/lib/types/workspace";

type WorkspaceState = {
  workspaces: Workspace[];
  currentWorkspaceId: number | null;
  members: WorkspaceMember[];
  isLoading: boolean;
  inviteModalOpen: boolean;
  openInviteModal: () => void;
  closeInviteModal: () => void;
  loadWorkspaces: () => Promise<void>;
  createWorkspace: (name: string) => Promise<Workspace>;
  switchWorkspace: (id: number) => void;
  inviteMember: (email: string, role?: WorkspaceRole) => Promise<string>;
  loadMembers: () => Promise<void>;
  acceptInvite: (token: string) => Promise<Workspace>;
  reset: () => void;
};

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      workspaces: [],
      currentWorkspaceId: null,
      members: [],
      isLoading: false,
      inviteModalOpen: false,

      openInviteModal: () => set({ inviteModalOpen: true }),
      closeInviteModal: () => set({ inviteModalOpen: false }),

      loadWorkspaces: async () => {
        set({ isLoading: true });
        try {
          const workspaces = await workspacesApi.fetchWorkspaces();
          const { currentWorkspaceId } = get();
          const validId = workspaces.some((w) => w.id === currentWorkspaceId)
            ? currentWorkspaceId
            : workspaces[0]?.id ?? null;
          set({ workspaces, currentWorkspaceId: validId });
          setWorkspaceHeader(validId);
        } catch {
          set({ workspaces: [], currentWorkspaceId: null });
          setWorkspaceHeader(null);
        } finally {
          set({ isLoading: false });
        }
      },

      createWorkspace: async (name) => {
        const workspace = await workspacesApi.createWorkspace(name);
        set((state) => ({
          workspaces: [...state.workspaces, workspace],
          currentWorkspaceId: workspace.id,
        }));
        setWorkspaceHeader(workspace.id);
        return workspace;
      },

      switchWorkspace: (id) => {
        set({ currentWorkspaceId: id, members: [] });
        setWorkspaceHeader(id);
      },

      inviteMember: async (email, role: WorkspaceRole = "member") => {
        const workspaceId = get().currentWorkspaceId;
        if (!workspaceId) throw new Error("No workspace selected");
        const result = await workspacesApi.inviteMember(
          workspaceId,
          email,
          role ?? "member",
        );
        return result.invite_url;
      },

      loadMembers: async () => {
        const workspaceId = get().currentWorkspaceId;
        if (!workspaceId) return;
        try {
          const members = await workspacesApi.fetchMembers(workspaceId);
          set({ members });
        } catch {
          set({ members: [] });
        }
      },

      acceptInvite: async (token) => {
        const result = await workspacesApi.acceptInvite(token);
        await get().loadWorkspaces();
        get().switchWorkspace(result.workspace.id);
        return result.workspace;
      },

      reset: () => {
        setWorkspaceHeader(null);
        set({
          workspaces: [],
          currentWorkspaceId: null,
          members: [],
          isLoading: false,
        });
      },
    }),
    {
      name: "devsprint-workspace",
      partialize: (state) => ({
        currentWorkspaceId: state.currentWorkspaceId,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.currentWorkspaceId) {
          setWorkspaceHeader(state.currentWorkspaceId);
        }
      },
    },
  ),
);

export function useCurrentWorkspace() {
  return useWorkspaceStore((s) =>
    s.workspaces.find((w) => w.id === s.currentWorkspaceId) ?? null,
  );
}
