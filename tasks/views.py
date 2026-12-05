from django.shortcuts import render
from django.contrib.auth.models import User
def dashboard(request):
    return render(request, 'tasks/dashboard.html')
def registration_page(request):
    return render(request,'tasks/registration_page.html')