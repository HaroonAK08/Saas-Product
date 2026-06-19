"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, UserPlus } from "lucide-react";

import { AuthGuard } from "@/components/auth/auth-guard";
import { Sidebar } from "@/components/dashboard/sidebar";
import { CreateWorkspaceModal } from "@/components/workspace/create-workspace-modal";
import { EmptyState } from "@/components/workspace/empty-state";
import { InviteMemberModal } from "@/components/workspace/invite-member-modal";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/store/auth-store";
import {
  useCurrentWorkspace,
  useWorkspaceStore,
} from "@/store/workspace-store";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const workspaces = useWorkspaceStore((s) => s.workspaces);
  const isLoading = useWorkspaceStore((s) => s.isLoading);
  const loadWorkspaces = useWorkspaceStore((s) => s.loadWorkspaces);
  const createWorkspace = useWorkspaceStore((s) => s.createWorkspace);
  const inviteMember = useWorkspaceStore((s) => s.inviteMember);
  const loadMembers = useWorkspaceStore((s) => s.loadMembers);
  const switchWorkspace = useWorkspaceStore((s) => s.switchWorkspace);
  const currentWorkspaceId = useWorkspaceStore((s) => s.currentWorkspaceId);
  const currentWorkspace = useCurrentWorkspace();

  const [createOpen, setCreateOpen] = useState(false);
  const inviteOpen = useWorkspaceStore((s) => s.inviteModalOpen);
  const openInviteModal = useWorkspaceStore((s) => s.openInviteModal);
  const closeInviteModal = useWorkspaceStore((s) => s.closeInviteModal);

  useEffect(() => {
    void loadWorkspaces();
  }, [loadWorkspaces]);

  useEffect(() => {
    if (currentWorkspace) void loadMembers();
  }, [currentWorkspace?.id, loadMembers]);

  const canInvite =
    currentWorkspace?.my_role === "owner" || currentWorkspace?.my_role === "admin";

  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-background">
        <Sidebar
          user={user}
          workspaces={workspaces}
          currentWorkspaceId={currentWorkspaceId}
          isLoading={isLoading}
          onCreateWorkspace={() => setCreateOpen(true)}
          onSwitchWorkspace={switchWorkspace}
          onLogout={async () => {
            useWorkspaceStore.getState().reset();
            await logout();
            router.push("/login");
          }}
        />

        <main className="flex min-h-screen flex-1 flex-col">
          {workspaces.length === 0 && !isLoading ? (
            <div className="flex flex-1 items-center justify-center p-8">
              <EmptyState
                icon={Building2}
                title="Create your first workspace"
                description="Workspaces keep your team's projects, tasks, and members organized in one place."
                actionLabel="Create workspace"
                onAction={() => setCreateOpen(true)}
              />
            </div>
          ) : (
            <>
              {currentWorkspace && (
                <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-8 py-5">
                  <div>
                    <div className="flex items-center gap-3">
                      <h1 className="text-2xl font-semibold tracking-tight">
                        {currentWorkspace.name}
                      </h1>
                      {currentWorkspace.my_role && (
                        <Badge variant={currentWorkspace.my_role}>
                          {currentWorkspace.my_role}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {currentWorkspace.member_count} member
                      {currentWorkspace.member_count === 1 ? "" : "s"}
                    </p>
                  </div>
                  {canInvite && (
                    <button
                      onClick={openInviteModal}
                      className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white shadow-sm shadow-brand/20 hover:bg-brand-hover"
                    >
                      <UserPlus className="h-4 w-4" />
                      Invite member
                    </button>
                  )}
                </header>
              )}

              <div className="flex-1 p-8">
                {currentWorkspace && currentWorkspace.member_count <= 1 && (
                  <div className="mb-8">
                    <EmptyState
                      icon={UserPlus}
                      title="Invite your team"
                      description="You're the only member here. Invite teammates to start collaborating on projects."
                      actionLabel="Invite member"
                      onAction={() => canInvite && openInviteModal()}
                      className="py-12"
                    />
                  </div>
                )}
                {children}
              </div>
            </>
          )}
        </main>
      </div>

      <CreateWorkspaceModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={createWorkspace}
      />
      <InviteMemberModal
        open={inviteOpen}
        onClose={closeInviteModal}
        onInvite={inviteMember}
      />
    </AuthGuard>
  );
}
