import { apiFetch } from "@/lib/api/client";
import type { Project } from "@/lib/types/project";

export async function fetchProjects(workspaceId: number) {
  return apiFetch<Project[]>(`/api/v1/workspaces/${workspaceId}/projects/`);
}

export async function fetchProject(id: number) {
  return apiFetch<Project>(`/api/v1/projects/${id}/`);
}

export async function createProject(
  workspaceId: number,
  data: { title: string; description?: string },
) {
  return apiFetch<Project>(`/api/v1/workspaces/${workspaceId}/projects/`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}
