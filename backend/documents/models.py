from django.conf import settings
from django.db import models


def empty_document():
    """An empty TipTap/ProseMirror document, so the editor always receives valid doc JSON."""
    return {'type': 'doc', 'content': [{'type': 'paragraph'}]}


class Document(models.Model):
    title = models.CharField(max_length=255, default='Untitled Document')
    content = models.JSONField(default=empty_document, blank=True)
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='documents',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return self.title


class DocumentShare(models.Model):
    PERMISSION_CHOICES = [('editor', 'Editor')]

    document = models.ForeignKey(Document, on_delete=models.CASCADE, related_name='shares')
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='document_shares',
    )
    permission = models.CharField(max_length=20, choices=PERMISSION_CHOICES, default='editor')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['document', 'user'], name='unique_document_share_per_user')
        ]

    def __str__(self):
        return f'{self.document_id} -> {self.user.username} ({self.permission})'
