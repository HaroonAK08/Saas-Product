import { apiFetch } from "@/lib/api/client";
import type { Task, TaskComment, TaskDetail, TaskFilters, TaskPriority, TaskStatus } from "@/lib/types/task";

function buildQuery(filters?: TaskFilters) {
  const params = new URLSearchParams();
  if (filters?.status) params.set("status", filters.status);
  if (filters?.priority) params.set("priority", filters.priority);
  if (filters?.assignee) params.set("assignee", filters.assignee);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export async function fetchTasks(projectId: number, filters?: TaskFilters) {
  return apiFetch<Task[]>(
    `/api/v1/projects/${projectId}/tasks/${buildQuery(filters)}`,
  );
}

export async function fetchTask(id: number) {
  return apiFetch<TaskDetail>(`/api/v1/tasks/${id}/`);
}

export async function createTask(
  projectId: number,
  data: {
    title: string;
    description?: string;
    assignee_id?: number | null;
    status?: TaskStatus;
    priority?: TaskPriority;
    due_date?: string | null;
  },
) {
  return apiFetch<Task>(`/api/v1/projects/${projectId}/tasks/`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateTask(
  id: number,
  data: Partial<{
    title: string;
    description: string;
    assignee_id: number | null;
    status: TaskStatus;
    priority: TaskPriority;
    due_date: string | null;
  }>,
) {
  return apiFetch<Task>(`/api/v1/tasks/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteTask(id: number) {
  return apiFetch<void>(`/api/v1/tasks/${id}/`, { method: "DELETE" });
}

export async function addComment(taskId: number, body: string) {
  return apiFetch<TaskComment>(`/api/v1/tasks/${taskId}/comments/`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
}
