export type ProjectStatus = "planning" | "active" | "on_hold" | "completed";

export type Project = {
  id: number;
  workspace: number;
  title: string;
  description: string;
  status: ProjectStatus;
  deadline: string | null;
  progress: number;
  created_by: number | null;
  created_at: string;
  updated_at: string;
};
