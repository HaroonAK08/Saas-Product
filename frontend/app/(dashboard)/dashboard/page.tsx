"use client";

import { FolderKanban, Users, Zap } from "lucide-react";

import { MembersPanel } from "@/components/dashboard/members-panel";
import { StatCard } from "@/components/ui/card";
import { useCurrentWorkspace, useWorkspaceStore } from "@/store/workspace-store";

export default function DashboardPage() {
  const workspace = useCurrentWorkspace();
  const members = useWorkspaceStore((s) => s.members);
  const openInviteModal = useWorkspaceStore((s) => s.openInviteModal);

  if (!workspace) return null;

  const canInvite =
    workspace.my_role === "owner" || workspace.my_role === "admin";

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold">
          Welcome back{workspace.name ? ` to ${workspace.name}` : ""}
        </h2>
        <p className="mt-1 text-sm text-muted">
          Here&apos;s what&apos;s happening in your workspace today.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Team members"
          value={workspace.member_count}
          hint="Active in this workspace"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Projects"
          value="—"
          hint="Coming in Phase 3"
          icon={<FolderKanban className="h-5 w-5" />}
        />
        <StatCard
          label="AI plans"
          value="—"
          hint="Coming in Phase 5"
          icon={<Zap className="h-5 w-5" />}
        />
      </div>

      <MembersPanel
        members={members}
        canInvite={canInvite}
        onInvite={openInviteModal}
      />
    </div>
  );
}
