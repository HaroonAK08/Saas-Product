"""Permission tests for workspace, project, and task RBAC."""

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from apps.accounts.models import User
from apps.projects.models import Project
from apps.tasks.models import Task
from apps.workspaces.models import Workspace, WorkspaceMember


def auth_header(user: User) -> dict[str, str]:
    token = RefreshToken.for_user(user)
    return {"HTTP_AUTHORIZATION": f"Bearer {token.access_token}"}


class RBACTestBase(APITestCase):
    def setUp(self) -> None:
        self.owner = User.objects.create_user(
            email="owner@test.com", password="pass12345", name="Owner"
        )
        self.admin = User.objects.create_user(
            email="admin@test.com", password="pass12345", name="Admin"
        )
        self.manager = User.objects.create_user(
            email="manager@test.com", password="pass12345", name="Manager"
        )
        self.member = User.objects.create_user(
            email="member@test.com", password="pass12345", name="Member"
        )

        self.workspace = Workspace.objects.create(
            name="Test WS",
            slug="test-ws-abc123",
            owner=self.owner,
        )
        for user, role in [
            (self.owner, WorkspaceMember.Role.OWNER),
            (self.admin, WorkspaceMember.Role.ADMIN),
            (self.manager, WorkspaceMember.Role.MANAGER),
            (self.member, WorkspaceMember.Role.MEMBER),
        ]:
            WorkspaceMember.objects.create(
                workspace=self.workspace, user=user, role=role
            )

        self.project = Project.objects.create(
            workspace=self.workspace,
            title="API Project",
            created_by=self.owner,
        )
        self.task = Task.objects.create(
            project=self.project,
            title="Build auth",
            assignee=self.member,
            created_by=self.manager,
        )


class WorkspacePermissionTests(RBACTestBase):
    def test_owner_can_delete_workspace(self) -> None:
        url = reverse("workspace-detail", kwargs={"pk": self.workspace.pk})
        response = self.client.delete(url, **auth_header(self.owner))
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

    def test_admin_cannot_delete_workspace(self) -> None:
        url = reverse("workspace-detail", kwargs={"pk": self.workspace.pk})
        response = self.client.delete(url, **auth_header(self.admin))
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertIn("delete this workspace", response.data["detail"].lower())

    def test_admin_can_invite_members(self) -> None:
        url = reverse("workspace-invite", kwargs={"pk": self.workspace.pk})
        response = self.client.post(
            url,
            {"email": "new@test.com", "role": "member"},
            format="json",
            **auth_header(self.admin),
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_manager_cannot_invite_members(self) -> None:
        url = reverse("workspace-invite", kwargs={"pk": self.workspace.pk})
        response = self.client.post(
            url,
            {"email": "new2@test.com", "role": "member"},
            format="json",
            **auth_header(self.manager),
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertIn("invite members", response.data["detail"].lower())


class ProjectPermissionTests(RBACTestBase):
    def test_manager_can_create_project(self) -> None:
        url = reverse("workspace-projects-list", kwargs={"workspace_pk": self.workspace.pk})
        response = self.client.post(
            url,
            {"title": "New Project"},
            format="json",
            **auth_header(self.manager),
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_member_cannot_create_project(self) -> None:
        url = reverse("workspace-projects-list", kwargs={"workspace_pk": self.workspace.pk})
        response = self.client.post(
            url,
            {"title": "Blocked Project"},
            format="json",
            **auth_header(self.member),
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertIn("create projects", response.data["detail"].lower())

    def test_member_cannot_delete_project(self) -> None:
        url = reverse("project-detail", kwargs={"pk": self.project.pk})
        response = self.client.delete(url, **auth_header(self.member))
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertIn("delete this project", response.data["detail"].lower())

    def test_admin_can_delete_project(self) -> None:
        project = Project.objects.create(
            workspace=self.workspace,
            title="Delete me",
            created_by=self.admin,
        )
        url = reverse("project-detail", kwargs={"pk": project.pk})
        response = self.client.delete(url, **auth_header(self.admin))
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)


class TaskPermissionTests(RBACTestBase):
    def test_manager_can_assign_task(self) -> None:
        url = reverse("task-assign", kwargs={"pk": self.task.pk})
        response = self.client.post(
            url,
            {"assignee_id": self.admin.id},
            format="json",
            **auth_header(self.manager),
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.task.refresh_from_db()
        self.assertEqual(self.task.assignee_id, self.admin.id)

    def test_member_cannot_assign_task(self) -> None:
        url = reverse("task-assign", kwargs={"pk": self.task.pk})
        response = self.client.post(
            url,
            {"assignee_id": self.admin.id},
            format="json",
            **auth_header(self.member),
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertIn("assign tasks", response.data["detail"].lower())

    def test_member_can_complete_own_task(self) -> None:
        url = reverse("task-complete", kwargs={"pk": self.task.pk})
        response = self.client.post(url, format="json", **auth_header(self.member))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.task.refresh_from_db()
        self.assertEqual(self.task.status, Task.Status.DONE)

    def test_member_cannot_complete_others_task(self) -> None:
        other_task = Task.objects.create(
            project=self.project,
            title="Admin task",
            assignee=self.admin,
            created_by=self.owner,
        )
        url = reverse("task-complete", kwargs={"pk": other_task.pk})
        response = self.client.post(url, format="json", **auth_header(self.member))
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertIn("assigned to you", response.data["detail"].lower())

    def test_owner_can_do_everything(self) -> None:
        create_url = reverse(
            "workspace-projects-list", kwargs={"workspace_pk": self.workspace.pk}
        )
        self.assertEqual(
            self.client.post(
                create_url, {"title": "Owner Project"}, format="json", **auth_header(self.owner)
            ).status_code,
            status.HTTP_201_CREATED,
        )

        assign_url = reverse("task-assign", kwargs={"pk": self.task.pk})
        self.assertEqual(
            self.client.post(
                assign_url,
                {"assignee_id": self.owner.id},
                format="json",
                **auth_header(self.owner),
            ).status_code,
            status.HTTP_200_OK,
        )

        invite_url = reverse("workspace-invite", kwargs={"pk": self.workspace.pk})
        self.assertEqual(
            self.client.post(
                invite_url,
                {"email": "owner-invite@test.com", "role": "member"},
                format="json",
                **auth_header(self.owner),
            ).status_code,
            status.HTTP_201_CREATED,
        )


class TaskLifecycleTests(RBACTestBase):
    def test_create_list_update_delete_task(self) -> None:
        list_url = reverse("project-tasks-list", kwargs={"project_pk": self.project.pk})
        create_response = self.client.post(
            list_url,
            {
                "title": "New feature",
                "description": "Ship it",
                "assignee_id": self.member.id,
                "priority": "high",
                "status": "todo",
            },
            format="json",
            **auth_header(self.manager),
        )
        self.assertEqual(create_response.status_code, status.HTTP_201_CREATED)
        task_id = create_response.data["id"]

        list_response = self.client.get(list_url, **auth_header(self.member))
        self.assertEqual(list_response.status_code, status.HTTP_200_OK)
        self.assertTrue(any(t["id"] == task_id for t in list_response.data))

        detail_url = reverse("task-detail", kwargs={"pk": task_id})
        patch_response = self.client.patch(
            detail_url,
            {"status": "in_progress"},
            format="json",
            **auth_header(self.member),
        )
        self.assertEqual(patch_response.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_response.data["status"], "in_progress")

        delete_response = self.client.delete(detail_url, **auth_header(self.manager))
        self.assertEqual(delete_response.status_code, status.HTTP_204_NO_CONTENT)

    def test_task_comments(self) -> None:
        comments_url = reverse("task-comments", kwargs={"pk": self.task.pk})
        post_response = self.client.post(
            comments_url,
            {"body": "Looks good!"},
            format="json",
            **auth_header(self.member),
        )
        self.assertEqual(post_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(post_response.data["body"], "Looks good!")

        get_response = self.client.get(comments_url, **auth_header(self.member))
        self.assertEqual(get_response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(get_response.data), 1)

        detail_url = reverse("task-detail", kwargs={"pk": self.task.pk})
        detail_response = self.client.get(detail_url, **auth_header(self.member))
        self.assertEqual(detail_response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(detail_response.data["comments"]), 1)

    def test_task_filters(self) -> None:
        Task.objects.create(
            project=self.project,
            title="Urgent unassigned",
            priority=Task.Priority.URGENT,
            status=Task.Status.TODO,
            created_by=self.manager,
        )
        list_url = reverse("project-tasks-list", kwargs={"project_pk": self.project.pk})

        by_priority = self.client.get(
            f"{list_url}?priority=urgent",
            **auth_header(self.member),
        )
        self.assertEqual(by_priority.status_code, status.HTTP_200_OK)
        self.assertTrue(all(t["priority"] == "urgent" for t in by_priority.data))

        by_assignee = self.client.get(
            f"{list_url}?assignee={self.member.id}",
            **auth_header(self.member),
        )
        self.assertEqual(by_assignee.status_code, status.HTTP_200_OK)
        self.assertTrue(all(t["assignee"]["id"] == self.member.id for t in by_assignee.data))

        by_status = self.client.get(
            f"{list_url}?status=todo",
            **auth_header(self.member),
        )
        self.assertEqual(by_status.status_code, status.HTTP_200_OK)
        self.assertTrue(all(t["status"] == "todo" for t in by_status.data))
