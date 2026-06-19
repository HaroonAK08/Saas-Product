from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register("tasks", views.TaskViewSet, basename="task")

urlpatterns = [
    path(
        "projects/<int:project_pk>/tasks/",
        views.TaskViewSet.as_view({"get": "list", "post": "create"}),
        name="project-tasks-list",
    ),
    *router.urls,
]
