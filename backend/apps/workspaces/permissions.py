"""Workspace permissions — re-exports from core RBAC."""

from apps.core.permissions import (
    CanDeleteWorkspace,
    CanInviteMembers,
    CanManageWorkspaceSettings,
    IsWorkspaceMember,
    Role,
)

__all__ = [
    "CanDeleteWorkspace",
    "CanInviteMembers",
    "CanManageWorkspaceSettings",
    "IsWorkspaceMember",
    "Role",
]
