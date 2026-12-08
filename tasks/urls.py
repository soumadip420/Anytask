from django.urls import path
from . import views
urlpatterns = [
    path('', views.dashboard, name="dashboard"),
    path('registrationpage/', views.registration_page, name='registerpage'),
    path('loginpage/', views.login_page, name='LoginPage'),
    path('logout/', views.LogoutUser, name='logout'),
    path('save/<int:website_id>/', views.save_website, name='save_website'),
    path('saved-sites/', views.saved_sites_page, name='saved_sites'),
]
