from django.contrib import admin
from django.urls import path, include
from django.views.generic import RedirectView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('accounts/', include('django.contrib.auth.urls')),
    path('', include('game.urls')),
    path('', RedirectView.as_view(pattern_name='game:play', permanent=False)),
]
