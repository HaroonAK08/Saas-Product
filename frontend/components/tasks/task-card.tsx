"use client";

import { Calendar, MessageSquare } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { Task } from "@/lib/types/task";

const priorityVariant = {
  low: "member" as const,
  medium: "manager" as const,
  high: "admin" as const,
  urgent: "owner" as const,
};

type TaskCardProps = {
  task: Task;
  onClick: () => void;
};

export function TaskCard({ task, onClick }: TaskCardProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className="w-full rounded-xl border border-border bg-card p-4 text-left shadow-sm transition hover:border-brand/30 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-brand/20"
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-medium leading-snug">{task.title}</h4>
        <Badge variant={priorityVariant[task.priority]}>{task.priority}</Badge>
      </div>
      {task.description && (
        <p className="mt-2 line-clamp-2 text-xs text-muted">{task.description}</p>
      )}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {task.assignee ? (
            <Avatar
              name={task.assignee.name}
              email={task.assignee.email}
              src={task.assignee.avatar}
              size="sm"
            />
          ) : (
            <span className="text-xs text-muted">Unassigned</span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted">
          {task.due_date && (
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {task.due_date}
            </span>
          )}
          {task.comment_count > 0 && (
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {task.comment_count}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
