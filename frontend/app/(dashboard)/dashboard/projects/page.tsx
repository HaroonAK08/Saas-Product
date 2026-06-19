"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FolderKanban, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/workspace/empty-state";
import * as projectsApi from "@/lib/api/projects";
import type { Project } from "@/lib/types/project";
import { useCurrentWorkspace, useWorkspaceStore } from "@/store/workspace-store";

export default function ProjectsPage() {
  const workspace = useCurrentWorkspace();
  const currentWorkspaceId = useWorkspaceStore((s) => s.currentWorkspaceId);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentWorkspaceId) return;
    setLoading(true);
    void projectsApi
      .fetchProjects(currentWorkspaceId)
      .then(setProjects)
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, [currentWorkspaceId]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!currentWorkspaceId || !title.trim()) return;
    setError(null);
    try {
      const project = await projectsApi.createProject(currentWorkspaceId, {
        title: title.trim(),
      });
      setProjects((prev) => [project, ...prev]);
      setTitle("");
      setCreateOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create project");
    }
  }

  if (!workspace) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Projects</h2>
          <p className="text-sm text-muted">Manage projects in {workspace.name}</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          New project
        </Button>
      </div>

      {createOpen && (
        <Card className="max-w-md">
          <form onSubmit={handleCreate} className="space-y-3">
            <h3 className="font-medium">Create project</h3>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Project name"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              autoFocus
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-2">
              <Button type="submit" disabled={!title.trim()}>
                Create
              </Button>
              <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <p className="text-sm text-muted">Loading projects...</p>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create a project to start adding tasks and tracking progress."
          actionLabel="Create project"
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Link key={project.id} href={`/dashboard/projects/${project.id}`}>
              <Card className="transition hover:ring-2 hover:ring-brand/20">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-light text-brand">
                    <FolderKanban className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{project.title}</h3>
                    <p className="mt-1 text-xs capitalize text-muted">{project.status}</p>
                    {project.description && (
                      <p className="mt-2 line-clamp-2 text-sm text-muted">
                        {project.description}
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
