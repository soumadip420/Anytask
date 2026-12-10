from django.urls import path
from . import views
urlpatterns = [
    path('', views.dashboard, name="dashboard"),
    path('registrationpage/', views.registration_page, name='registerpage'),
    path('loginpage/', views.login_page, name='LoginPage'),
    path('logout/', views.LogoutUser, name='logout'),
    path('save/<int:website_id>/', views.save_website, name='save_website'),
    path('saved-sites/', views.saved_sites_page, name='saved_sites'),
    path('category/<int:category_id>/', views.categories_items, name='category'),
    path('browse/', views.browse_categories, name='browse'),
    path('track-visit/<int:website_id>/',views.track_visit,name='track_visit'),
    path('history/', views.history_page, name='history'),
    path('clear-history/', views.clear_history, name='clear_history'),
    path('all-sites/', views.all_sites, name='all_sites'),
    path('search/', views.search_websites, name='search_websites'),
]
