from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PostViewSet
from .auth_views import (
    login_view, 
    logout_view, 
    user_info, 
    password_reset_request,
    password_reset_confirm
)

router = DefaultRouter()
router.register(r'posts', PostViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('auth/login/', login_view, name='login'),
    path('auth/logout/', logout_view, name='logout'),
    path('auth/user/', user_info, name='user_info'),
    path('auth/password-reset/', password_reset_request, name='password_reset_request'),
    path('auth/password-reset-confirm/<str:uidb64>/<str:token>/', password_reset_confirm, name='password_reset_confirm'),
]