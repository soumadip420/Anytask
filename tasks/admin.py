from django.contrib import admin
from .models import Profile,Category, Website, saved_sites, Comment, History, WebsiteVisit
admin.site.register(Profile)

admin.site.register(Category)
admin.site.register(saved_sites)
admin.site.register(Comment)
admin.site.register(History)

@admin.register(Website)
class WebsiteAdmin(admin.ModelAdmin):
    list_display = ('name', 'url', 'pricing')
    search_fields = ('name', 'description')
    list_filter = ('categories', 'pricing')
    filter_horizontal = ('categories',)
    list_editable = ('pricing',)
    
@admin.register(WebsiteVisit)
class WebsiteVisitAdmin(admin.ModelAdmin):
    list_display = ('website', 'date', 'visit_count')
    search_fields = ('website__name',)
    list_filter = ('date',)
    ordering = ('-date', '-visit_count')
    readonly_fields = ('visit_count',)