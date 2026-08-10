from django.contrib.auth.models import User
from django.db.models import Q
from django.http import Http404
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied

from .models import Document, DocumentShare
from .permissions import IsOwnerOrSharedEditor
from .serializers import DocumentSerializer, DocumentShareSerializer, UserSummarySerializer


class DocumentListCreateView(generics.ListCreateAPIView):
    """A user's own documents ("My Documents")."""

    serializer_class = DocumentSerializer

    def get_queryset(self):
        return Document.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class SharedDocumentListView(generics.ListAPIView):
    """Documents someone else owns but has shared with the current user."""

    serializer_class = DocumentSerializer

    def get_queryset(self):
        return Document.objects.filter(shares__user=self.request.user).distinct()


class DocumentDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = DocumentSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrSharedEditor]

    def get_queryset(self):
        user = self.request.user
        return Document.objects.filter(Q(owner=user) | Q(shares__user=user)).distinct()

    def perform_destroy(self, instance):
        if instance.owner_id != self.request.user.id:
            raise PermissionDenied('Only the document owner can delete this document.')
        instance.delete()


class DocumentSharesView(generics.ListCreateAPIView):
    """List people with access to a document, or share it with someone new."""

    serializer_class = DocumentShareSerializer

    def get_document(self):
        document = get_object_or_404(Document, pk=self.kwargs['pk'])
        user = self.request.user
        has_access = document.owner_id == user.id or document.shares.filter(user=user).exists()
        if not has_access:
            raise Http404
        if self.request.method == 'POST' and document.owner_id != user.id:
            raise PermissionDenied('Only the document owner can share this document.')
        return document

    def get_queryset(self):
        return DocumentShare.objects.filter(document=self.get_document()).select_related('user')

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['document'] = self.get_document()
        return context


class DocumentShareDetailView(generics.DestroyAPIView):
    def get_object(self):
        document = get_object_or_404(Document, pk=self.kwargs['pk'])
        user = self.request.user
        if document.owner_id != user.id:
            if document.shares.filter(user=user).exists():
                raise PermissionDenied('Only the document owner can manage sharing.')
            raise Http404
        return get_object_or_404(DocumentShare, document=document, user_id=self.kwargs['user_id'])


class UserListView(generics.ListAPIView):
    """Other users available to share documents with."""

    serializer_class = UserSummarySerializer

    def get_queryset(self):
        return User.objects.exclude(id=self.request.user.id).order_by('username')
