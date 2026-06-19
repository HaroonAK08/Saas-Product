"use client";

import { Mail, UserPlus } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { WorkspaceMember, WorkspaceRole } from "@/lib/types/workspace";

type MembersPanelProps = {
  members: WorkspaceMember[];
  canInvite: boolean;
  onInvite: () => void;
};

export function MembersPanel({ members, canInvite, onInvite }: MembersPanelProps) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Team members</h3>
          <p className="mt-0.5 text-sm text-muted">
            {members.length} member{members.length === 1 ? "" : "s"} in this workspace
          </p>
        </div>
        {canInvite && (
          <Button size="sm" onClick={onInvite}>
            <UserPlus className="h-4 w-4" />
            Invite
          </Button>
        )}
      </div>

      <div className="mt-6 divide-y divide-border">
        {members.map((member) => (
          <div key={member.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <Avatar
              name={member.user.name}
              email={member.user.email}
              src={member.user.avatar}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {member.user.name || member.user.email}
              </p>
              <p className="flex items-center gap-1 truncate text-xs text-muted">
                <Mail className="h-3 w-3" />
                {member.user.email}
              </p>
            </div>
            <Badge variant={member.role as WorkspaceRole}>{member.role}</Badge>
          </div>
        ))}
      </div>
    </Card>
  );
}
