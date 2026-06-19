"""Shared role-based access control for DevSprint."""

from __future__ import annotations

from typing import TYPE_CHECKING

from apps.workspaces.models import Workspace, WorkspaceMember
from rest_framework import permissions
from rest_framework.request import Request

if TYPE_CHECKING:
    from apps.projects.models import Project
    from apps.tasks.models import Task


Role = WorkspaceMember.Role


def get_membership(user, workspace: Workspace) -> WorkspaceMember | None:
    if not user.is_authenticated:
        return None
    return WorkspaceMember.objects.filter(workspace=workspace, user=user).first()


def get_user_role(user, workspace: Workspace) -> str | None:
    if workspace.owner_id == user.id:
        return Role.OWNER
    membership = get_membership(user, workspace)
    return membership.role if membership else None


def user_has_any_role(user, workspace: Workspace, roles: list[str]) -> bool:
    role = get_user_role(user, workspace)
    return role in roles if role else False


def get_workspace_from_obj(obj) -> Workspace | None:
    if isinstance(obj, Workspace):
        return obj
    if hasattr(obj, "workspace"):
        return obj.workspace
    if hasattr(obj, "project"):
        return obj.project.workspace
    return None


class WorkspaceRolePermission(permissions.BasePermission):
    """Base permission that checks the user's role within a workspace."""

    allowed_roles: tuple[str, ...] = ()
    action_label: str = "perform this action"

    default_message = "You do not have permission to perform this action."
    message = default_message

    def _deny(self, user_role: str | None) -> bool:
        if user_role is None:
            self.message = "You are not a member of this workspace."
        else:
            allowed = ", ".join(self.allowed_roles)
            self.message = (
                f"You do not have permission to {self.action_label}. "
                f"Required role(s): {allowed}. Your role: {user_role}."
            )
        return False

    def _check_workspace(self, request: Request, workspace: Workspace | None) -> bool:
        if workspace is None:
            self.message = "Workspace not found."
            return False
        role = get_user_role(request.user, workspace)
        if role in self.allowed_roles:
            return True
        return self._deny(role)

    def has_object_permission(self, request: Request, view, obj) -> bool:
        workspace = get_workspace_from_obj(obj)
        return self._check_workspace(request, workspace)


class IsWorkspaceMember(permissions.BasePermission):
    message = "You are not a member of this workspace."

    def has_object_permission(self, request: Request, view, obj) -> bool:
        workspace = get_workspace_from_obj(obj)
        if workspace is None:
            return False
        return get_membership(request.user, workspace) is not None or workspace.owner_id == request.user.id


class CanDeleteWorkspace(WorkspaceRolePermission):
    allowed_roles = (Role.OWNER,)
    action_label = "delete this workspace"


class CanInviteMembers(WorkspaceRolePermission):
    allowed_roles = (Role.OWNER, Role.ADMIN)
    action_label = "invite members to this workspace"


class CanManageWorkspaceSettings(WorkspaceRolePermission):
    allowed_roles = (Role.OWNER, Role.ADMIN)
    action_label = "update workspace settings"


class CanCreateProject(WorkspaceRolePermission):
    allowed_roles = (Role.OWNER, Role.ADMIN, Role.MANAGER)
    action_label = "create projects in this workspace"


class CanDeleteProject(WorkspaceRolePermission):
    allowed_roles = (Role.OWNER, Role.ADMIN)
    action_label = "delete this project"


class CanManageProject(WorkspaceRolePermission):
    allowed_roles = (Role.OWNER, Role.ADMIN, Role.MANAGER)
    action_label = "update this project"


class CanAssignTasks(WorkspaceRolePermission):
    allowed_roles = (Role.OWNER, Role.ADMIN, Role.MANAGER)
    action_label = "assign tasks"


class CanCompleteTask(permissions.BasePermission):
    message = "You do not have permission to complete this task."

    def has_object_permission(self, request: Request, view, obj: Task) -> bool:
        workspace = get_workspace_from_obj(obj)
        if workspace is None:
            self.message = "Workspace not found."
            return False

        role = get_user_role(request.user, workspace)
        if role is None:
            self.message = "You are not a member of this workspace."
            return False

        if role in (Role.OWNER, Role.ADMIN, Role.MANAGER):
            return True

        if obj.assignee_id == request.user.id:
            return True

        self.message = (
            "You can only complete tasks assigned to you. "
            f"Your role ({role}) cannot complete other members' tasks."
        )
        return False
