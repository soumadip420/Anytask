from django.shortcuts import render,redirect
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.http import JsonResponse
from django.contrib.auth import login, logout, authenticate
from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import User
from django.db.models import Count
from django.db.models import F
from django.utils import timezone
from django.views.decorators.http import require_POST
from .models import Website
from .form import *
def dashboard(request):

    websites = Website.objects.all().order_by('-id')

    categories = Category.objects.all().order_by('name')

    saved_ids = set()

    if request.user.is_authenticated:
        saved_ids = set(
            saved_sites.objects.filter(
                user=request.user
            ).values_list('website_id', flat=True)
        )

    context = {
        'websites': websites,
        'saved_ids': saved_ids,
        'categories': categories
    }

    return render(request, 'tasks/dashboard.html', context)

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

@require_POST
def save_website(request, website_id):

    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Login required'}, status=401)

    website = get_object_or_404(Website, id=website_id)

    action = request.POST.get('action')

    if action == 'save':
        saved_sites.objects.get_or_create(
            user=request.user,
            website=website
        )
        is_saved = True

    elif action == 'unsave':
        saved_sites.objects.filter(
            user=request.user,
            website=website
        ).delete()
        is_saved = False

    else:
        return JsonResponse({'error': 'Invalid action'}, status=400)

    if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
        return JsonResponse({'saved': is_saved})

    return redirect('saved_sites')

@login_required(login_url='LoginPage')
def saved_sites_page(request):

    favorites = saved_sites.objects.filter(
        user=request.user
    ).select_related('website').order_by('-saved_at')

    context = {'favorites': favorites}

    return render(request, 'tasks/saved_website.html', context)


def categories_items(request, category_id):
    category = get_object_or_404(Category, id=category_id)

    websites = category.websites.all().order_by('-id')

    saved_ids = set()

    if request.user.is_authenticated:

        saved_ids = set(
            saved_sites.objects.filter(
                user=request.user
            ).values_list('website_id', flat=True)
        )

    context = {
        'category': category,
        'websites': websites,
        'saved_ids': saved_ids
    }

    return render(request, 'tasks/category.html', context)

def browse_categories(request):

    categories = Category.objects.annotate(
        website_count=Count('websites')
    ).order_by('name')

    context = {
        'categories': categories
    }

    return render(request, 'tasks/browse_categoriess.html', context)
@require_POST
def track_visit(request, website_id):

    website = get_object_or_404(Website, id=website_id)

    today = timezone.localdate()

    with transaction.atomic():

        visit, created = WebsiteVisit.objects.get_or_create(
            website=website,
            date=today
        )

        WebsiteVisit.objects.filter(
            id=visit.id
        ).update(
            visit_count=F('visit_count') + 1
        )

        if request.user.is_authenticated:

            History.objects.create(
                user=request.user,
                website=website
            )

    return JsonResponse({'success': True})