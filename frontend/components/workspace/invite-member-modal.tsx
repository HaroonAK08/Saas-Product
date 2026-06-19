"use client";

import { useState } from "react";
import { CheckCircle2, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { WorkspaceRole } from "@/lib/types/workspace";

type InviteMemberModalProps = {
  open: boolean;
  onClose: () => void;
  onInvite: (email: string, role: WorkspaceRole) => Promise<string>;
};

export function InviteMemberModal({ open, onClose, onInvite }: InviteMemberModalProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<WorkspaceRole>("member");
  const [error, setError] = useState<string | null>(null);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  function handleClose() {
    setEmail("");
    setRole("member");
    setError(null);
    setInviteUrl(null);
    setCopied(false);
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const url = await onInvite(email.trim(), role);
      setInviteUrl(url);
      setEmail("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send invite");
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    if (!inviteUrl) return;
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Invite member"
      description="They'll receive an email with a link to join your workspace."
    >
      {inviteUrl ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-medium">Invite sent successfully</p>
              <p className="mt-1 text-sm text-emerald-700">
                In development, you can also share this link directly:
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <input
              readOnly
              value={inviteUrl}
              className="min-w-0 flex-1 rounded-lg border border-border bg-slate-50 px-3 py-2 text-xs"
            />
            <Button type="button" variant="secondary" size="sm" onClick={copyLink}>
              <Copy className="h-4 w-4" />
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <div className="flex justify-end">
            <Button onClick={handleClose}>Done</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="invite-email"
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="teammate@company.com"
            required
          />
          <Select
            id="invite-role"
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value as WorkspaceRole)}
          >
            <option value="member">Member — view and complete tasks</option>
            <option value="manager">Manager — assign tasks and manage projects</option>
            <option value="admin">Admin — manage members and settings</option>
          </Select>
          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send invite"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
