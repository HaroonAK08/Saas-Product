import type { User } from "@/lib/types/auth";

export type TaskStatus = "todo" | "in_progress" | "review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export type Task = {
  id: number;
  project: number;
  title: string;
  description: string;
  assignee: User | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  created_by: User | null;
  comment_count: number;
  created_at: string;
  updated_at: string;
};

export type TaskDetail = Task & {
  comments: TaskComment[];
};

export type TaskComment = {
  id: number;
  task: number;
  author: User;
  body: string;
  created_at: string;
  updated_at: string;
};

export type TaskFilters = {
  status?: TaskStatus | "";
  priority?: TaskPriority | "";
  assignee?: string;
};

export const TASK_STATUSES: { value: TaskStatus; label: string }[] = [
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "review", label: "Review" },
  { value: "done", label: "Done" },
];

export const TASK_PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];
