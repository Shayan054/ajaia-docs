from rest_framework import permissions


class IsOwnerOrSharedEditor(permissions.BasePermission):
    """Owners have full control. Shared users can view/edit but not delete."""

    def has_object_permission(self, request, view, obj):
        if obj.owner_id == request.user.id:
            return True
        if request.method in (*permissions.SAFE_METHODS, 'PUT', 'PATCH'):
            return obj.shares.filter(user=request.user).exists()
        return False
