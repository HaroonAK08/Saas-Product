"use client";

import {
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { User } from "@/lib/types/auth";
import type { Workspace } from "@/lib/types/workspace";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/projects", label: "Projects", icon: Sparkles, disabled: false },
  { href: "#", label: "Team", icon: Users, disabled: true },
  { href: "#", label: "Settings", icon: Settings, disabled: true },
];

type SidebarProps = {
  user: User | null;
  workspaces: Workspace[];
  currentWorkspaceId: number | null;
  isLoading: boolean;
  onCreateWorkspace: () => void;
  onSwitchWorkspace: (id: number) => void;
  onLogout: () => void;
};

export function Sidebar({
  user,
  workspaces,
  currentWorkspaceId,
  isLoading,
  onCreateWorkspace,
  onSwitchWorkspace,
  onLogout,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-border bg-sidebar">
      <div className="border-b border-border p-5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-sm font-bold text-white">
            DS
          </div>
          <div>
            <p className="font-semibold text-foreground">DevSprint</p>
            <p className="text-xs text-muted">Team workspace</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between px-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Workspaces
            </p>
            <button
              onClick={onCreateWorkspace}
              className="flex h-6 w-6 items-center justify-center rounded-md text-muted hover:bg-sidebar-active hover:text-foreground"
              title="New workspace"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {isLoading ? (
            <div className="space-y-2 px-2">
              {[1, 2].map((i) => (
                <div key={i} className="h-9 animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : workspaces.length === 0 ? (
            <p className="px-2 text-xs text-muted">No workspaces yet</p>
          ) : (
            <div className="space-y-1">
              {workspaces.map((workspace) => (
                <button
                  key={workspace.id}
                  onClick={() => onSwitchWorkspace(workspace.id)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition",
                    workspace.id === currentWorkspaceId
                      ? "bg-sidebar-active font-medium text-foreground ring-1 ring-border"
                      : "text-muted hover:bg-slate-50 hover:text-foreground",
                  )}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-brand-light text-xs font-semibold text-brand">
                    {workspace.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{workspace.name}</span>
                  <span className="text-xs text-muted">{workspace.member_count}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <nav className="space-y-1">
          <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted">
            Menu
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
                  item.disabled && "pointer-events-none opacity-40",
                  active
                    ? "bg-sidebar-active font-medium text-foreground ring-1 ring-border"
                    : "text-muted hover:bg-slate-50 hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
                {item.disabled && (
                  <Badge className="ml-auto text-[10px]">Soon</Badge>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-border p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3 ring-1 ring-border">
          <Avatar name={user?.name} email={user?.email ?? ""} src={user?.avatar} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {user?.name || "User"}
            </p>
            <p className="truncate text-xs text-muted">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-slate-50 hover:text-foreground"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </aside>
  );
}
