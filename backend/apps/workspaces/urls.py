from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register("workspaces", views.WorkspaceViewSet, basename="workspace")

urlpatterns = [
    path("workspaces/invites/accept/", views.AcceptInviteView.as_view(), name="workspace-invite-accept"),
    *router.urls,
]
