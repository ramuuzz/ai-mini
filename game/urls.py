from django.urls import path
from . import views

app_name = 'game'

urlpatterns = [
    path('play/', views.play, name='play'),
    path('api/highscores/', views.highscores_api, name='highscores_api'),
    path('api/submit_score/', views.submit_score_api, name='submit_score_api'),
    path('api/next_move/', views.next_move_api, name='next_move_api'),
    path('accounts/signup/', views.signup_view, name='signup'),
]
