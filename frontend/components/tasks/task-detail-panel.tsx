"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import * as tasksApi from "@/lib/api/tasks";
import type { Task, TaskDetail, TaskPriority, TaskStatus } from "@/lib/types/task";
import { TASK_PRIORITIES, TASK_STATUSES } from "@/lib/types/task";
import type { WorkspaceMember } from "@/lib/types/workspace";

type TaskDetailPanelProps = {
  taskId: number | null;
  members: WorkspaceMember[];
  onClose: () => void;
  onUpdated: (task: Task) => void;
};

export function TaskDetailPanel({
  taskId,
  members,
  onClose,
  onUpdated,
}: TaskDetailPanelProps) {
  const [task, setTask] = useState<TaskDetail | null>(null);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!taskId) {
      setTask(null);
      return;
    }
    setLoading(true);
    void tasksApi
      .fetchTask(taskId)
      .then(setTask)
      .catch(() => setError("Failed to load task"))
      .finally(() => setLoading(false));
  }, [taskId]);

  if (!taskId) return null;

  async function handleUpdate(field: string, value: string | number | null) {
    if (!task) return;
    try {
      const updated = await tasksApi.updateTask(task.id, { [field]: value });
      const detail = await tasksApi.fetchTask(task.id);
      setTask(detail);
      onUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  }

  async function handleComment(e: React.FormEvent) {
    e.preventDefault();
    if (!task || !comment.trim()) return;
    try {
      await tasksApi.addComment(task.id, comment.trim());
      setComment("");
      const detail = await tasksApi.fetchTask(task.id);
      setTask(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add comment");
    }
  }

  return (
    <div className="fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-border bg-card shadow-2xl">
      <div className="flex items-center justify-between border-b border-border p-5">
        <h2 className="font-semibold">Task details</h2>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-muted hover:bg-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {loading ? (
        <p className="p-5 text-sm text-muted">Loading...</p>
      ) : task ? (
        <div className="flex flex-1 flex-col overflow-y-auto">
          <div className="space-y-4 border-b border-border p-5">
            <h3 className="text-lg font-semibold">{task.title}</h3>
            {task.description && (
              <p className="text-sm text-muted">{task.description}</p>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Select
                id="detail-status"
                label="Status"
                value={task.status}
                onChange={(e) => void handleUpdate("status", e.target.value)}
              >
                {TASK_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
              <Select
                id="detail-priority"
                label="Priority"
                value={task.priority}
                onChange={(e) => void handleUpdate("priority", e.target.value)}
              >
                {TASK_PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </Select>
            </div>
            <Select
              id="detail-assignee"
              label="Assignee"
              value={task.assignee?.id ?? ""}
              onChange={(e) =>
                void handleUpdate(
                  "assignee_id",
                  e.target.value ? Number(e.target.value) : null,
                )
              }
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.user.id} value={m.user.id}>
                  {m.user.name || m.user.email}
                </option>
              ))}
            </Select>
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>

          <div className="flex-1 p-5">
            <h4 className="mb-4 text-sm font-semibold">
              Comments ({task.comments.length})
            </h4>
            <div className="space-y-4">
              {task.comments.length === 0 ? (
                <p className="text-sm text-muted">No comments yet.</p>
              ) : (
                task.comments.map((c) => (
                  <div key={c.id} className="rounded-xl bg-slate-50 p-3 ring-1 ring-border">
                    <div className="mb-2 flex items-center gap-2">
                      <Avatar
                        name={c.author.name}
                        email={c.author.email}
                        src={c.author.avatar}
                        size="sm"
                      />
                      <div>
                        <p className="text-sm font-medium">
                          {c.author.name || c.author.email}
                        </p>
                        <p className="text-xs text-muted">
                          {new Date(c.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm">{c.body}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <form onSubmit={handleComment} className="border-t border-border p-5">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write a comment..."
              rows={3}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <Button type="submit" className="mt-2" disabled={!comment.trim()}>
              Add comment
            </Button>
          </form>
        </div>
      ) : (
        <p className="p-5 text-sm text-red-600">{error ?? "Task not found"}</p>
      )}
    </div>
  );
}
