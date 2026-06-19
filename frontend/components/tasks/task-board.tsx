"use client";

import { useRef, useState } from "react";

import type { Task, TaskStatus } from "@/lib/types/task";
import { TASK_STATUSES } from "@/lib/types/task";

import { TaskCard } from "./task-card";

type TaskBoardProps = {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onStatusChange: (taskId: number, status: TaskStatus) => void;
};

export function TaskBoard({ tasks, onTaskClick, onStatusChange }: TaskBoardProps) {
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<TaskStatus | null>(null);
  const draggedRef = useRef(false);

  function handleDragStart(e: React.DragEvent, taskId: number) {
    draggedRef.current = true;
    setDraggingId(taskId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(taskId));
  }

  function handleDragEnd() {
    setDraggingId(null);
    setDropTarget(null);
    setTimeout(() => {
      draggedRef.current = false;
    }, 0);
  }

  function handleDragOver(e: React.DragEvent, status: TaskStatus) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDropTarget(status);
  }

  function handleDragLeave(e: React.DragEvent, status: TaskStatus) {
    const related = e.relatedTarget as Node | null;
    if (!e.currentTarget.contains(related)) {
      setDropTarget((prev) => (prev === status ? null : prev));
    }
  }

  function handleDrop(e: React.DragEvent, status: TaskStatus) {
    e.preventDefault();
    const taskId = Number(e.dataTransfer.getData("text/plain"));
    setDraggingId(null);
    setDropTarget(null);
    if (!taskId) return;
    const task = tasks.find((t) => t.id === taskId);
    if (task && task.status !== status) {
      onStatusChange(taskId, status);
    }
  }

  function handleTaskClick(task: Task) {
    if (draggedRef.current) return;
    onTaskClick(task);
  }

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex min-w-max gap-4">
        {TASK_STATUSES.map((column) => {
          const columnTasks = tasks.filter((t) => t.status === column.value);
          const isDropTarget = dropTarget === column.value;

          return (
            <div
              key={column.value}
              className={`flex w-72 shrink-0 flex-col rounded-xl bg-slate-50 p-3 ring-1 transition ${
                isDropTarget ? "bg-brand-light ring-2 ring-brand/40" : "ring-border"
              }`}
              onDragOver={(e) => handleDragOver(e, column.value)}
              onDragLeave={(e) => handleDragLeave(e, column.value)}
              onDrop={(e) => handleDrop(e, column.value)}
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <h3 className="text-sm font-semibold">{column.label}</h3>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs text-muted ring-1 ring-border">
                  {columnTasks.length}
                </span>
              </div>
              <div className="flex max-h-[calc(100vh-22rem)] flex-1 flex-col gap-3 overflow-y-auto">
                {columnTasks.length === 0 ? (
                  <p
                    className={`px-1 py-6 text-center text-xs ${
                      isDropTarget ? "text-brand" : "text-muted"
                    }`}
                  >
                    {isDropTarget ? "Drop here" : "No tasks"}
                  </p>
                ) : (
                  columnTasks.map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task.id)}
                      onDragEnd={handleDragEnd}
                      className={`group cursor-grab active:cursor-grabbing ${
                        draggingId === task.id ? "opacity-40" : ""
                      }`}
                    >
                      <TaskCard task={task} onClick={() => handleTaskClick(task)} />
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
