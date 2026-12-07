from django.shortcuts import render,redirect
from django.db import transaction
from django.contrib.auth import login, logout, authenticate
from django.contrib.auth.models import User
from django.views.decorators.http import require_POST
from .models import Website
from .form import *
def dashboard(request):
    websites=list(Website.objects.values('id','name','url','description').order_by("-id"))
    return render(request, 'tasks/dashboard.html', {'websites':websites})

def registration_page(request):
    form = RegisterForm()

    if request.method == "POST":
        form = RegisterForm(request.POST)

        if form.is_valid():
            user = form.save()
            Profile.objects.create(user=user)
            return redirect('LoginPage')

    context = {'form': form}
    return render(request, 'tasks/registerpage.html', context)

def login_page(request):
    if request.method=="POST":
        username=request.POST.get('username')
        password=request.POST.get('password')
        user=authenticate(request,username=username,password=password)
        if user is not None:
            login(request,user)
            return redirect('dashboard')
    context={}
    return render(request,'tasks/login.html', context)

@require_POST
def LogoutUser(request):
    logout(request)
    return redirect('LoginPage')