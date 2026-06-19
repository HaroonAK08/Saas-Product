from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register("projects", views.ProjectViewSet, basename="project")

urlpatterns = [
    path(
        "workspaces/<int:workspace_pk>/projects/",
        views.ProjectViewSet.as_view({"get": "list", "post": "create"}),
        name="workspace-projects-list",
    ),
    *router.urls,
]
