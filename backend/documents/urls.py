from django.urls import path

from . import views

urlpatterns = [
    path('documents/', views.DocumentListCreateView.as_view(), name='document-list-create'),
    path('documents/shared/', views.SharedDocumentListView.as_view(), name='document-shared-list'),
    path('documents/<int:pk>/', views.DocumentDetailView.as_view(), name='document-detail'),
    path('documents/<int:pk>/shares/', views.DocumentSharesView.as_view(), name='document-shares'),
    path(
        'documents/<int:pk>/shares/<int:user_id>/',
        views.DocumentShareDetailView.as_view(),
        name='document-share-detail',
    ),
    path('users/', views.UserListView.as_view(), name='user-list'),
]
