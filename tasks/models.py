from django.db import models
from django.contrib.auth.models import User
class Profile(models.Model):
    user=models.OneToOneField(User,on_delete=models.CASCADE,related_name='profile')
    bio=models.CharField(max_length=200, blank=True)
    created_at=models.DateTimeField(auto_now_add=True)
    def __str__(self):
        return self.user.username
    
class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name
    
class Website(models.Model):

    PRICING_CHOICES = [
        ('free', 'Free'),
        ('freemium', 'Freemium'),
        ('paid', 'Paid'),
        ('unknown', 'Unknown'),
    ]

    name = models.CharField(max_length=100)
    url = models.URLField(unique=True)
    description = models.TextField(blank=True)

    categories = models.ManyToManyField(
        Category,
        related_name='websites',
        blank=True
    )

    pricing = models.CharField(
        max_length=10,
        choices=PRICING_CHOICES,
        default='unknown'
    )

    def __str__(self):
        return self.name
class saved_sites(models.Model):
    user=models.ForeignKey(User, on_delete=models.CASCADE, related_name='saved_sites')
    website = models.ForeignKey(Website, on_delete=models.CASCADE)
    saved_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'website'],
                name='unique_user_website'
            )
        ]

class Comment(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    website = models.ForeignKey(Website, on_delete=models.CASCADE)
    comment = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True) 

class History(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    website = models.ForeignKey(Website, on_delete=models.CASCADE)
    visited_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.user.username

class WebsiteVisit(models.Model):
    website = models.ForeignKey(
        Website,
        on_delete=models.CASCADE,
        related_name='visits'
    )

    date = models.DateField()
    visit_count = models.PositiveBigIntegerField(default=0)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['website', 'date'],
                name='unique_website_visit_date'
            )
        ]

    def __str__(self):
        return f"{self.website.name} - {self.date} - {self.visit_count}"

