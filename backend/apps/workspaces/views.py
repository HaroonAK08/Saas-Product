from django.conf import settings
from django.core.mail import send_mail
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Workspace, WorkspaceInvite, WorkspaceMember
from .permissions import (
    CanDeleteWorkspace,
    CanInviteMembers,
    CanManageWorkspaceSettings,
    IsWorkspaceMember,
)
from .serializers import (
    AcceptInviteSerializer,
    InviteMemberSerializer,
    WorkspaceCreateSerializer,
    WorkspaceMemberSerializer,
    WorkspaceSerializer,
    WorkspaceUpdateSerializer,
)


def get_user_workspaces(user):
    return Workspace.objects.filter(members__user=user).distinct()


class WorkspaceViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        return get_user_workspaces(self.request.user).prefetch_related("members__user")

    def get_serializer_class(self):
        if self.action == "create":
            return WorkspaceCreateSerializer
        if self.action in ("update", "partial_update"):
            return WorkspaceUpdateSerializer
        return WorkspaceSerializer

    def get_permissions(self):
        if self.action in ("update", "partial_update"):
            return [IsAuthenticated(), IsWorkspaceMember(), CanManageWorkspaceSettings()]
        if self.action == "destroy":
            return [IsAuthenticated(), IsWorkspaceMember(), CanDeleteWorkspace()]
        if self.action == "invite":
            return [IsAuthenticated(), IsWorkspaceMember(), CanInviteMembers()]
        if self.action == "members":
            return [IsAuthenticated(), IsWorkspaceMember()]
        return super().get_permissions()

    def create(self, request: Request, *args, **kwargs) -> Response:
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        workspace = serializer.save()
        output = WorkspaceSerializer(workspace, context={"request": request})
        return Response(output.data, status=status.HTTP_201_CREATED)

    def perform_destroy(self, instance: Workspace) -> None:
        instance.delete()

    @action(detail=True, methods=["post"], url_path="invite")
    def invite(self, request: Request, pk=None) -> Response:
        workspace = self.get_object()
        serializer = InviteMemberSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"].lower()
        role = serializer.validated_data["role"]

        if WorkspaceMember.objects.filter(
            workspace=workspace,
            user__email=email,
        ).exists():
            return Response(
                {"detail": "User is already a member of this workspace."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        pending = WorkspaceInvite.objects.filter(
            workspace=workspace,
            email=email,
            accepted_at__isnull=True,
        ).first()
        if pending and pending.is_pending:
            return Response(
                {"detail": "An invite is already pending for this email."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        invite = WorkspaceInvite.create_invite(
            workspace=workspace,
            email=email,
            invited_by=request.user,
            role=role,
        )

        invite_url = f"{settings.FRONTEND_URL}/invite/accept?token={invite.token}"
        send_mail(
            subject=f"DevSprint — Join {workspace.name}",
            message=(
                f"You've been invited to join {workspace.name} on DevSprint.\n\n"
                f"Accept invite: {invite_url}\n\n"
                f"This link expires on {invite.expires_at:%Y-%m-%d %H:%M UTC}."
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
            fail_silently=False,
        )

        return Response(
            {"detail": "Invite sent.", "invite_url": invite_url},
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=["get"], url_path="members")
    def members(self, request: Request, pk=None) -> Response:
        workspace = self.get_object()
        members = workspace.members.select_related("user")
        serializer = WorkspaceMemberSerializer(members, many=True)
        return Response(serializer.data)


class AcceptInviteView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request: Request) -> Response:
        serializer = AcceptInviteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        token = serializer.validated_data["token"]

        invite = get_object_or_404(WorkspaceInvite, token=token)

        if invite.accepted_at:
            return Response(
                {"detail": "Invite has already been accepted."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if invite.is_expired:
            return Response(
                {"detail": "Invite has expired."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if invite.email != request.user.email.lower():
            return Response(
                {"detail": "This invite was sent to a different email address."},
                status=status.HTTP_403_FORBIDDEN,
            )

        if WorkspaceMember.objects.filter(
            workspace=invite.workspace,
            user=request.user,
        ).exists():
            if not invite.accepted_at:
                invite.accepted_at = timezone.now()
                invite.save(update_fields=["accepted_at"])
            return Response(
                {"detail": "You are already a member.", "workspace_id": invite.workspace_id},
                status=status.HTTP_200_OK,
            )

        WorkspaceMember.objects.create(
            workspace=invite.workspace,
            user=request.user,
            role=invite.role,
        )
        invite.accepted_at = timezone.now()
        invite.save(update_fields=["accepted_at"])

        workspace_data = WorkspaceSerializer(
            invite.workspace,
            context={"request": request},
        ).data
        return Response(
            {
                "detail": "Invite accepted.",
                "workspace": workspace_data,
            },
            status=status.HTTP_200_OK,
        )
