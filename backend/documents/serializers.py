from django.contrib.auth.models import User
from rest_framework import serializers

from .models import Document, DocumentShare


class DocumentSerializer(serializers.ModelSerializer):
    owner = serializers.ReadOnlyField(source='owner.username')

    class Meta:
        model = Document
        fields = ['id', 'title', 'content', 'owner', 'created_at', 'updated_at']
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']

    def validate_title(self, value):
        if not value.strip():
            raise serializers.ValidationError('Title cannot be blank.')
        return value.strip()


class UserSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username']


class DocumentShareSerializer(serializers.ModelSerializer):
    user = UserSummarySerializer(read_only=True)
    username = serializers.CharField(write_only=True)

    class Meta:
        model = DocumentShare
        fields = ['id', 'user', 'permission', 'created_at', 'username']
        read_only_fields = ['id', 'permission', 'created_at']

    def validate_username(self, value):
        try:
            user = User.objects.get(username=value)
        except User.DoesNotExist:
            raise serializers.ValidationError('No user with that username.')

        document = self.context['document']
        if user == document.owner:
            raise serializers.ValidationError("You can't share a document with its owner.")
        if DocumentShare.objects.filter(document=document, user=user).exists():
            raise serializers.ValidationError('This document is already shared with that user.')

        self._target_user = user
        return value

    def create(self, validated_data):
        validated_data.pop('username')
        return DocumentShare.objects.create(
            document=self.context['document'], user=self._target_user, **validated_data
        )
