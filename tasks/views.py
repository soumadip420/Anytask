from django.shortcuts import render
from django.contrib.auth.models import User
from .models import Website
def dashboard(request):
    websites=list(Website.objects.values('id','name','url','description').order_by("-id"))
    return render(request, 'tasks/dashboard.html', {'websites':websites})
def registration_page(request):
    return render(request,'tasks/registration_page.html')