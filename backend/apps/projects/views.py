from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response

from apps.core.permissions import (
    CanCreateProject,
    CanDeleteProject,
    CanManageProject,
    IsWorkspaceMember,
    get_user_role,
)
from apps.workspaces.models import Workspace

from .models import Project
from .serializers import ProjectCreateSerializer, ProjectSerializer


class ProjectViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_workspace(self) -> Workspace:
        if "workspace_pk" in self.kwargs:
            workspace = get_object_or_404(Workspace, pk=self.kwargs["workspace_pk"])
            if get_user_role(self.request.user, workspace) is None:
                from rest_framework.exceptions import PermissionDenied

                raise PermissionDenied("You are not a member of this workspace.")
            return workspace
        project = self.get_object()
        return project.workspace

    def get_queryset(self):
        user = self.request.user
        qs = Project.objects.filter(workspace__members__user=user).distinct()
        workspace_pk = self.kwargs.get("workspace_pk")
        if workspace_pk:
            qs = qs.filter(workspace_id=workspace_pk)
        return qs.select_related("workspace", "created_by")

    def get_serializer_class(self):
        if self.action == "create":
            return ProjectCreateSerializer
        return ProjectSerializer

    def get_permissions(self):
        if self.action == "create":
            return [IsAuthenticated(), CanCreateProject()]
        if self.action == "destroy":
            return [IsAuthenticated(), IsWorkspaceMember(), CanDeleteProject()]
        if self.action in ("update", "partial_update"):
            return [IsAuthenticated(), IsWorkspaceMember(), CanManageProject()]
        if self.action in ("retrieve", "list"):
            return [IsAuthenticated(), IsWorkspaceMember()]
        return super().get_permissions()

    def get_object(self):
        obj = super().get_object()
        if self.action in ("retrieve", "update", "partial_update", "destroy"):
            self.check_object_permissions(self.request, obj)
        return obj

    def list(self, request: Request, *args, **kwargs) -> Response:
        workspace = get_object_or_404(Workspace, pk=self.kwargs["workspace_pk"])
        self.check_object_permissions(request, workspace)
        return super().list(request, *args, **kwargs)

    def create(self, request: Request, *args, **kwargs) -> Response:
        workspace = get_object_or_404(Workspace, pk=self.kwargs["workspace_pk"])
        self.check_object_permissions(request, workspace)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        project = serializer.save(
            workspace=workspace,
            created_by=request.user,
        )
        output = ProjectSerializer(project)
        return Response(output.data, status=status.HTTP_201_CREATED)
