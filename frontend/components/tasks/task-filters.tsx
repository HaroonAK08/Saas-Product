"use client";

import { Filter } from "lucide-react";

import { Select } from "@/components/ui/input";
import type { TaskFilters, TaskPriority, TaskStatus } from "@/lib/types/task";
import { TASK_PRIORITIES, TASK_STATUSES } from "@/lib/types/task";
import type { WorkspaceMember } from "@/lib/types/workspace";

type TaskFiltersBarProps = {
  filters: TaskFilters;
  members: WorkspaceMember[];
  onChange: (filters: TaskFilters) => void;
};

export function TaskFiltersBar({ filters, members, onChange }: TaskFiltersBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-muted">
        <Filter className="h-4 w-4" />
        Filters
      </div>
      <Select
        id="filter-status"
        value={filters.status ?? ""}
        onChange={(e) =>
          onChange({ ...filters, status: e.target.value as TaskStatus | "" })
        }
        className="w-auto min-w-[140px]"
      >
        <option value="">All statuses</option>
        {TASK_STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </Select>
      <Select
        id="filter-priority"
        value={filters.priority ?? ""}
        onChange={(e) =>
          onChange({ ...filters, priority: e.target.value as TaskPriority | "" })
        }
        className="w-auto min-w-[140px]"
      >
        <option value="">All priorities</option>
        {TASK_PRIORITIES.map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </Select>
      <Select
        id="filter-assignee"
        value={filters.assignee ?? ""}
        onChange={(e) => onChange({ ...filters, assignee: e.target.value })}
        className="w-auto min-w-[160px]"
      >
        <option value="">All assignees</option>
        <option value="me">Assigned to me</option>
        <option value="unassigned">Unassigned</option>
        {members.map((m) => (
          <option key={m.user.id} value={String(m.user.id)}>
            {m.user.name || m.user.email}
          </option>
        ))}
      </Select>
    </div>
  );
}
