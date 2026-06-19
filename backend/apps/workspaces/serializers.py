from apps.accounts.serializers import UserSerializer
from apps.workspaces.models import Workspace, WorkspaceInvite, WorkspaceMember
from rest_framework import serializers


class WorkspaceMemberSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = WorkspaceMember
        fields = ("id", "user", "role", "joined_at")
        read_only_fields = fields


class WorkspaceSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)
    member_count = serializers.SerializerMethodField()
    my_role = serializers.SerializerMethodField()

    class Meta:
        model = Workspace
        fields = (
            "id",
            "name",
            "slug",
            "owner",
            "member_count",
            "my_role",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "slug", "owner", "created_at", "updated_at")

    def get_member_count(self, obj: Workspace) -> int:
        return obj.members.count()

    def get_my_role(self, obj: Workspace) -> str | None:
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return None
        membership = obj.members.filter(user=request.user).first()
        return membership.role if membership else None


class WorkspaceCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Workspace
        fields = ("name",)

    def create(self, validated_data: dict) -> Workspace:
        user = self.context["request"].user
        workspace = Workspace.objects.create(
            name=validated_data["name"],
            slug=Workspace.generate_slug(validated_data["name"]),
            owner=user,
        )
        WorkspaceMember.objects.create(
            workspace=workspace,
            user=user,
            role=WorkspaceMember.Role.OWNER,
        )
        return workspace


class WorkspaceUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Workspace
        fields = ("name",)


class InviteMemberSerializer(serializers.Serializer):
    email = serializers.EmailField()
    role = serializers.ChoiceField(
        choices=WorkspaceMember.Role.choices,
        default=WorkspaceMember.Role.MEMBER,
    )

    def validate_role(self, value: str) -> str:
        if value == WorkspaceMember.Role.OWNER:
            raise serializers.ValidationError("Cannot invite as owner.")
        return value


class AcceptInviteSerializer(serializers.Serializer):
    token = serializers.CharField()


class WorkspaceInviteSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkspaceInvite
        fields = ("id", "email", "role", "expires_at", "accepted_at", "created_at")
        read_only_fields = fields
