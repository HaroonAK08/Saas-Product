from django.db.models import Count
from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response

from apps.accounts.models import User
from apps.core.permissions import (
    CanAssignTasks,
    CanCompleteTask,
    CanManageProject,
    IsWorkspaceMember,
    Role,
    get_user_role,
)
from apps.projects.models import Project
from apps.workspaces.models import WorkspaceMember

from .models import Task, TaskComment
from .serializers import (
    AssignTaskSerializer,
    CompleteTaskSerializer,
    TaskCommentCreateSerializer,
    TaskCommentSerializer,
    TaskCreateSerializer,
    TaskDetailSerializer,
    TaskSerializer,
    TaskUpdateSerializer,
)


class TaskViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        user = self.request.user
        qs = (
            Task.objects.filter(project__workspace__members__user=user)
            .distinct()
            .select_related("project", "assignee", "created_by")
            .annotate(comment_count_annotated=Count("comments"))
        )
        project_pk = self.kwargs.get("project_pk")
        if project_pk:
            qs = qs.filter(project_id=project_pk)

        params = self.request.query_params
        if status_filter := params.get("status"):
            qs = qs.filter(status=status_filter)
        if priority := params.get("priority"):
            qs = qs.filter(priority=priority)
        if assignee := params.get("assignee"):
            if assignee == "me":
                qs = qs.filter(assignee=user)
            elif assignee == "unassigned":
                qs = qs.filter(assignee__isnull=True)
            else:
                qs = qs.filter(assignee_id=assignee)

        return qs

    def get_serializer_class(self):
        if self.action == "create":
            return TaskCreateSerializer
        if self.action == "retrieve":
            return TaskDetailSerializer
        if self.action in ("update", "partial_update"):
            return TaskUpdateSerializer
        if self.action == "assign":
            return AssignTaskSerializer
        if self.action == "complete":
            return CompleteTaskSerializer
        if self.action == "comments":
            return TaskCommentCreateSerializer
        return TaskSerializer

    def get_permissions(self):
        if self.action == "create":
            return [IsAuthenticated(), CanAssignTasks()]
        if self.action == "assign":
            return [IsAuthenticated(), CanAssignTasks()]
        if self.action == "complete":
            return [IsAuthenticated(), CanCompleteTask()]
        if self.action == "comments":
            return [IsAuthenticated(), IsWorkspaceMember()]
        if self.action in ("update", "partial_update", "destroy"):
            return [IsAuthenticated(), IsWorkspaceMember()]
        if self.action in ("retrieve", "list"):
            return [IsAuthenticated(), IsWorkspaceMember()]
        return super().get_permissions()

    def _validate_assignee(self, project: Project, assignee_id: int | None) -> User | None:
        if assignee_id is None:
            return None
        try:
            assignee = User.objects.get(pk=assignee_id)
        except User.DoesNotExist as exc:
            raise ValidationError({"assignee_id": "User not found."}) from exc
        if not WorkspaceMember.objects.filter(workspace=project.workspace, user=assignee).exists():
            if project.workspace.owner_id != assignee.id:
                raise ValidationError({"assignee_id": "Assignee must be a workspace member."})
        return assignee

    def _check_task_update_permissions(self, request: Request, task: Task, data: dict) -> None:
        role = get_user_role(request.user, task.project.workspace)
        is_manager_plus = role in (Role.OWNER, Role.ADMIN, Role.MANAGER)

        if "assignee_id" in data:
            perm = CanAssignTasks()
            if not perm.has_object_permission(request, self, task.project):
                raise PermissionDenied(perm.message)

        new_status = data.get("status")
        if new_status == Task.Status.DONE:
            perm = CanCompleteTask()
            if not perm.has_object_permission(request, self, task):
                raise PermissionDenied(perm.message)
        elif new_status and new_status != task.status:
            if not is_manager_plus and task.assignee_id != request.user.id:
                raise PermissionDenied(
                    "You can only update status on tasks assigned to you."
                )

        other_fields = {"title", "description", "priority", "due_date"} & data.keys()
        if other_fields and not is_manager_plus:
            raise PermissionDenied(
                "You do not have permission to update task details. "
                f"Your role: {role}."
            )

        if self.action == "destroy" and not is_manager_plus:
            raise PermissionDenied(
                "You do not have permission to delete tasks. "
                f"Your role: {role}."
            )

    def list(self, request: Request, *args, **kwargs) -> Response:
        project = get_object_or_404(Project, pk=self.kwargs["project_pk"])
        self.check_object_permissions(request, project)
        queryset = self.filter_queryset(self.get_queryset())
        serializer = TaskSerializer(queryset, many=True)
        return Response(serializer.data)

    def retrieve(self, request: Request, *args, **kwargs) -> Response:
        task = self.get_object()
        self.check_object_permissions(request, task.project)
        serializer = TaskDetailSerializer(task)
        return Response(serializer.data)

    def create(self, request: Request, *args, **kwargs) -> Response:
        project = get_object_or_404(Project, pk=self.kwargs["project_pk"])
        self.check_object_permissions(request, project)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data.copy()
        assignee = self._validate_assignee(project, data.pop("assignee_id", None))
        task = Task.objects.create(
            project=project,
            created_by=request.user,
            assignee=assignee,
            **data,
        )
        return Response(TaskSerializer(task).data, status=status.HTTP_201_CREATED)

    def partial_update(self, request: Request, *args, **kwargs) -> Response:
        task = self.get_object()
        self.check_object_permissions(request, task.project)
        serializer = self.get_serializer(task, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        self._check_task_update_permissions(request, task, data)

        if "assignee_id" in data:
            task.assignee = self._validate_assignee(task.project, data.pop("assignee_id"))

        for field, value in data.items():
            setattr(task, field, value)
        task.save()
        return Response(TaskSerializer(task).data)

    def destroy(self, request: Request, *args, **kwargs) -> Response:
        task = self.get_object()
        self.check_object_permissions(request, task.project)
        self._check_task_update_permissions(request, task, {})
        task.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["post"], url_path="assign")
    def assign(self, request: Request, pk=None) -> Response:
        task = self.get_object()
        self.check_object_permissions(request, task.project)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        assignee = self._validate_assignee(
            task.project,
            serializer.validated_data.get("assignee_id"),
        )
        task.assignee = assignee
        task.save(update_fields=["assignee", "updated_at"])
        return Response(TaskSerializer(task).data)

    @action(detail=True, methods=["post"], url_path="complete")
    def complete(self, request: Request, pk=None) -> Response:
        task = self.get_object()
        self.check_object_permissions(request, task)
        perm = CanCompleteTask()
        if not perm.has_object_permission(request, self, task):
            raise PermissionDenied(perm.message)
        task.status = Task.Status.DONE
        task.save(update_fields=["status", "updated_at"])
        return Response(TaskSerializer(task).data)

    @action(detail=True, methods=["get", "post"], url_path="comments")
    def comments(self, request: Request, pk=None) -> Response:
        task = self.get_object()
        self.check_object_permissions(request, task.project)

        if request.method == "GET":
            comments = task.comments.select_related("author")
            return Response(TaskCommentSerializer(comments, many=True).data)

        serializer = TaskCommentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        comment = TaskComment.objects.create(
            task=task,
            author=request.user,
            body=serializer.validated_data["body"],
        )
        return Response(
            TaskCommentSerializer(comment).data,
            status=status.HTTP_201_CREATED,
        )
