from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Document, DocumentShare


class DocumentAPITests(APITestCase):
    def setUp(self):
        self.alice = User.objects.create_user(username='alice', password='alice-pass')
        self.bob = User.objects.create_user(username='bob', password='bob-pass')
        self.alice_doc = Document.objects.create(
            title="Alice's doc", content={'text': 'hello'}, owner=self.alice
        )

    def test_create_document_assigns_authenticated_user_as_owner(self):
        self.client.force_authenticate(user=self.bob)
        response = self.client.post(
            '/api/documents/', {'title': 'Bob doc', 'content': {'text': 'hi'}}, format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['owner'], 'bob')
        doc = Document.objects.get(id=response.data['id'])
        self.assertEqual(doc.owner, self.bob)

    def test_user_only_sees_own_documents_in_list(self):
        Document.objects.create(title="Bob's doc", content={}, owner=self.bob)
        self.client.force_authenticate(user=self.alice)
        response = self.client.get('/api/documents/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        titles = [doc['title'] for doc in response.data]
        self.assertEqual(titles, ["Alice's doc"])

    def test_user_cannot_retrieve_another_users_document(self):
        self.client.force_authenticate(user=self.bob)
        response = self.client.get(f'/api/documents/{self.alice_doc.id}/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_unauthenticated_request_is_rejected(self):
        response = self.client.get('/api/documents/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_document_rejects_blank_title(self):
        self.client.force_authenticate(user=self.alice)
        response = self.client.post(
            '/api/documents/', {'title': '   ', 'content': {}}, format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class DocumentSharingTests(APITestCase):
    def setUp(self):
        self.alice = User.objects.create_user(username='alice', password='alice-pass')
        self.bob = User.objects.create_user(username='bob', password='bob-pass')
        self.carol = User.objects.create_user(username='carol', password='carol-pass')
        self.doc = Document.objects.create(title="Alice's doc", owner=self.alice)

    def test_owner_can_access_own_document(self):
        self.client.force_authenticate(user=self.alice)
        response = self.client.get(f'/api/documents/{self.doc.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_shared_user_can_view_and_edit_document(self):
        DocumentShare.objects.create(document=self.doc, user=self.bob)
        self.client.force_authenticate(user=self.bob)

        get_response = self.client.get(f'/api/documents/{self.doc.id}/')
        self.assertEqual(get_response.status_code, status.HTTP_200_OK)

        put_response = self.client.put(
            f'/api/documents/{self.doc.id}/',
            {'title': 'Edited by bob', 'content': {}},
            format='json',
        )
        self.assertEqual(put_response.status_code, status.HTTP_200_OK)
        self.assertEqual(put_response.data['owner'], 'alice')

    def test_unrelated_user_cannot_access_document(self):
        self.client.force_authenticate(user=self.carol)
        response = self.client.get(f'/api/documents/{self.doc.id}/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_shared_user_cannot_delete_document(self):
        DocumentShare.objects.create(document=self.doc, user=self.bob)
        self.client.force_authenticate(user=self.bob)
        response = self.client.delete(f'/api/documents/{self.doc.id}/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertTrue(Document.objects.filter(id=self.doc.id).exists())

    def test_owner_can_share_and_revoke_access(self):
        self.client.force_authenticate(user=self.alice)

        share_response = self.client.post(
            f'/api/documents/{self.doc.id}/shares/', {'username': 'bob'}, format='json'
        )
        self.assertEqual(share_response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(DocumentShare.objects.filter(document=self.doc, user=self.bob).exists())

        revoke_response = self.client.delete(f'/api/documents/{self.doc.id}/shares/{self.bob.id}/')
        self.assertEqual(revoke_response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(DocumentShare.objects.filter(document=self.doc, user=self.bob).exists())

    def test_shared_editor_cannot_share_or_revoke(self):
        DocumentShare.objects.create(document=self.doc, user=self.bob)
        self.client.force_authenticate(user=self.bob)

        share_response = self.client.post(
            f'/api/documents/{self.doc.id}/shares/', {'username': 'carol'}, format='json'
        )
        self.assertEqual(share_response.status_code, status.HTTP_403_FORBIDDEN)

    def test_cannot_share_document_twice_with_same_user(self):
        DocumentShare.objects.create(document=self.doc, user=self.bob)
        self.client.force_authenticate(user=self.alice)
        response = self.client.post(
            f'/api/documents/{self.doc.id}/shares/', {'username': 'bob'}, format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
