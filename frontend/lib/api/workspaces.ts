import { apiFetch, setWorkspaceHeader } from "@/lib/api/client";
import type { Workspace, WorkspaceMember, WorkspaceRole } from "@/lib/types/workspace";

export async function fetchWorkspaces() {
  return apiFetch<Workspace[]>("/api/v1/workspaces/");
}

export async function createWorkspace(name: string) {
  return apiFetch<Workspace>("/api/v1/workspaces/", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export async function updateWorkspace(id: number, name: string) {
  return apiFetch<Workspace>(`/api/v1/workspaces/${id}/`, {
    method: "PATCH",
    body: JSON.stringify({ name }),
  });
}

export async function deleteWorkspace(id: number) {
  return apiFetch<void>(`/api/v1/workspaces/${id}/`, {
    method: "DELETE",
  });
}

export async function inviteMember(
  workspaceId: number,
  email: string,
  role: WorkspaceRole = "member",
) {
  return apiFetch<{ detail: string; invite_url: string }>(
    `/api/v1/workspaces/${workspaceId}/invite/`,
    {
      method: "POST",
      body: JSON.stringify({ email, role }),
    },
  );
}

export async function fetchMembers(workspaceId: number) {
  return apiFetch<WorkspaceMember[]>(`/api/v1/workspaces/${workspaceId}/members/`);
}

export async function acceptInvite(token: string) {
  return apiFetch<{ detail: string; workspace: Workspace }>(
    "/api/v1/workspaces/invites/accept/",
    {
      method: "POST",
      body: JSON.stringify({ token }),
    },
  );
}

export function activateWorkspace(id: number | null) {
  setWorkspaceHeader(id);
}
