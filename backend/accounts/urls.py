from django.urls import path
from .views import SignupView, LoginView

urlpatterns = [
    path('signup', SignupView.as_view(), name='signup'),  # POST /api/users/signup
    path('login', LoginView.as_view(), name='login'),     # POST /api/users/login
]
