from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.decorators import api_view
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle


class LoginView(ObtainAuthToken):
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"


@api_view(["GET"])
def current_user(request):
    user = request.user
    return Response({
        "username": user.get_username(),
        "permissions": {
            "view_journal": user.has_perm("field_log.view_workentry"),
            "add_work_entry": user.has_perm("field_log.add_workentry"),
            "change_work_entry": user.has_perm("field_log.change_workentry"),
            "delete_work_entry": user.has_perm("field_log.delete_workentry"),
            "view_cost_report": user.has_perm("field_log.view_cost_report"),
        },
    })
