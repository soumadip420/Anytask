from django.db import models
from django.contrib.auth.models import User
# Create your models here.
class Profile(models.Model):
    user=models.OneToOneField(User,on_delete=models.CASCADE,related_name='profile')
    bio=models.CharField(max_length=200, blank=True)
    created_at=models.DateTimeField(auto_now_add=True)
    def __str__(self):
        return self.user.username
class Website(models.Model):
    name = models.CharField(max_length=100)
    url = models.URLField(unique=True)
    description = models.TextField(blank=True)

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

