from django.contrib import admin

from .models import Document, DocumentShare


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ['id', 'title', 'owner', 'updated_at']
    list_filter = ['owner']


@admin.register(DocumentShare)
class DocumentShareAdmin(admin.ModelAdmin):
    list_display = ['id', 'document', 'user', 'permission', 'created_at']
    list_filter = ['permission']
