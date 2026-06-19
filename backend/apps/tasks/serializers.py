from rest_framework import serializers

from apps.accounts.serializers import UserSerializer

from .models import Task, TaskComment


class TaskCommentSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)

    class Meta:
        model = TaskComment
        fields = ("id", "task", "author", "body", "created_at", "updated_at")
        read_only_fields = ("id", "task", "author", "created_at", "updated_at")


class TaskCommentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = TaskComment
        fields = ("body",)


class TaskSerializer(serializers.ModelSerializer):
    assignee = UserSerializer(read_only=True)
    created_by = UserSerializer(read_only=True)
    assignee_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    comment_count = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = (
            "id",
            "project",
            "title",
            "description",
            "assignee",
            "assignee_id",
            "status",
            "priority",
            "due_date",
            "created_by",
            "comment_count",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "project",
            "assignee",
            "created_by",
            "comment_count",
            "created_at",
            "updated_at",
        )

    def get_comment_count(self, obj: Task) -> int:
        if hasattr(obj, "comment_count_annotated"):
            return obj.comment_count_annotated
        return obj.comments.count()


class TaskDetailSerializer(TaskSerializer):
    comments = TaskCommentSerializer(many=True, read_only=True)

    class Meta(TaskSerializer.Meta):
        fields = TaskSerializer.Meta.fields + ("comments",)


class TaskCreateSerializer(serializers.ModelSerializer):
    assignee_id = serializers.IntegerField(required=False, allow_null=True)

    class Meta:
        model = Task
        fields = ("title", "description", "assignee_id", "status", "priority", "due_date")


class TaskUpdateSerializer(serializers.ModelSerializer):
    assignee_id = serializers.IntegerField(required=False, allow_null=True)

    class Meta:
        model = Task
        fields = (
            "title",
            "description",
            "assignee_id",
            "status",
            "priority",
            "due_date",
        )


class AssignTaskSerializer(serializers.Serializer):
    assignee_id = serializers.IntegerField(allow_null=True)


class CompleteTaskSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=[Task.Status.DONE])
