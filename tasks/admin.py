from django.contrib import admin
from .models import Profile, Website, saved_sites, Comment, History
# Register your models here.
admin.site.register(Profile)
admin.site.register(Website)
admin.site.register(saved_sites)
admin.site.register(Comment)
admin.site.register(History)