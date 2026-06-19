"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";

import { CreateTaskModal } from "@/components/tasks/create-task-modal";
import { TaskBoard } from "@/components/tasks/task-board";
import { TaskDetailPanel } from "@/components/tasks/task-detail-panel";
import { TaskFiltersBar } from "@/components/tasks/task-filters";
import { Button } from "@/components/ui/button";
import * as projectsApi from "@/lib/api/projects";
import * as tasksApi from "@/lib/api/tasks";
import type { Project } from "@/lib/types/project";
import type { Task, TaskFilters, TaskPriority, TaskStatus } from "@/lib/types/task";
import { useWorkspaceStore } from "@/store/workspace-store";
import { useAuthStore } from "@/store/auth-store";

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [projectId, setProjectId] = useState<number | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filters, setFilters] = useState<TaskFilters>({});
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const members = useWorkspaceStore((s) => s.members);
  const loadMembers = useWorkspaceStore((s) => s.loadMembers);
  const currentUserId = useAuthStore((s) => s.user?.id);
  const fetchIdRef = useRef(0);

  useEffect(() => {
    void params.then((p) => setProjectId(Number(p.id)));
  }, [params]);

  const loadTasks = useCallback(async () => {
    if (!projectId) return;
    const fetchId = ++fetchIdRef.current;
    try {
      const data = await tasksApi.fetchTasks(projectId, filters);
      if (fetchId === fetchIdRef.current) {
        setTasks(data);
      }
    } catch {
      // keep current tasks on fetch error
    }
  }, [projectId, filters]);

  useEffect(() => {
    if (!projectId) return;
    void projectsApi.fetchProject(projectId).then(setProject);
    void loadMembers();
  }, [projectId, loadMembers]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  function taskMatchesFilters(task: Task, activeFilters: TaskFilters) {
    if (activeFilters.status && task.status !== activeFilters.status) return false;
    if (activeFilters.priority && task.priority !== activeFilters.priority) return false;
    if (activeFilters.assignee === "unassigned" && task.assignee) return false;
    if (activeFilters.assignee === "me") {
      if (!currentUserId || task.assignee?.id !== currentUserId) return false;
    }
    if (
      activeFilters.assignee &&
      activeFilters.assignee !== "me" &&
      activeFilters.assignee !== "unassigned" &&
      task.assignee?.id !== Number(activeFilters.assignee)
    ) {
      return false;
    }
    return true;
  }

  async function handleCreateTask(data: {
    title: string;
    description: string;
    assignee_id: number | null;
    priority: TaskPriority;
    status: TaskStatus;
    due_date: string;
  }) {
    if (!projectId) return;
    const created = await tasksApi.createTask(projectId, {
      ...data,
      due_date: data.due_date || null,
    });
    if (taskMatchesFilters(created, filters)) {
      setTasks((prev) => [created, ...prev.filter((t) => t.id !== created.id)]);
    }
    void loadTasks();
  }

  async function handleStatusChange(taskId: number, status: TaskStatus) {
    const previous = tasks;
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status } : t)),
    );
    try {
      await tasksApi.updateTask(taskId, { status });
    } catch {
      setTasks(previous);
    }
  }

  function handleTaskUpdated(updated: Task) {
    setTasks((prev) =>
      prev.map((t) => (t.id === updated.id ? { ...t, ...updated } : t)),
    );
    void loadTasks();
  }

  if (!project) {
    return <p className="text-sm text-muted">Loading project...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/dashboard/projects"
            className="mb-2 inline-flex items-center gap-1 text-sm text-muted hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to projects
          </Link>
          <h2 className="text-lg font-semibold">{project.title}</h2>
          <p className="text-sm capitalize text-muted">{project.status}</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          New task
        </Button>
      </div>

      <TaskFiltersBar filters={filters} members={members} onChange={setFilters} />
      <TaskBoard
        tasks={tasks}
        onTaskClick={(task) => setSelectedTaskId(task.id)}
        onStatusChange={handleStatusChange}
      />

      <CreateTaskModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        members={members}
        onCreate={handleCreateTask}
      />

      <TaskDetailPanel
        taskId={selectedTaskId}
        members={members}
        onClose={() => setSelectedTaskId(null)}
        onUpdated={handleTaskUpdated}
      />
    </div>
  );
}
