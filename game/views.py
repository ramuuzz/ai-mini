from django.shortcuts import render, redirect
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.contrib.auth.decorators import login_required
from .models import HighScore
from django.contrib.auth import get_user_model
from django.contrib.auth import login, authenticate
from django.views.decorators.csrf import csrf_exempt
import json
from . import ai

def play(request):
    return render(request, 'game/play.html')

def highscores_api(request):
    scores = HighScore.objects.select_related('user').order_by('-score')[:20]
    data = [{'user': s.user.username, 'score': s.score, 'created': s.created.isoformat()} for s in scores]
    return JsonResponse({'highscores': data})

@require_POST
def submit_score_api(request):
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'auth required'}, status=403)
    try:
        score = int(request.POST.get('score', 0))
    except ValueError:
        return JsonResponse({'error': 'invalid score'}, status=400)
    HighScore.objects.create(user=request.user, score=score)
    return JsonResponse({'ok': True})

def signup_view(request):
    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')
        if username and password:
            User = get_user_model()
            user = User.objects.create_user(username=username, password=password)
            login(request, user)
            return redirect('game:play')
    return render(request, 'registration/signup.html')


@csrf_exempt
def next_move_api(request):
    """Accepts JSON POST with snake (list of [x,y]), food [x,y], cols, rows. Returns path list or error."""
    if request.method != 'POST':
        return JsonResponse({'error': 'POST required'}, status=405)
    try:
        payload = json.loads(request.body.decode('utf-8'))
        snake = payload.get('snake', [])
        food = payload.get('food')
        cols = int(payload.get('cols', 20))
        rows = int(payload.get('rows', 20))
    except Exception:
        return JsonResponse({'error': 'invalid payload'}, status=400)

    # Create blocked set from snake body
    blocked = set([f"{s[0]},{s[1]}" for s in snake[1:]])  # Don't block head
    path = ai.find_path(snake[0], food, blocked, cols, rows)
    
    print(f"A* path request: head={snake[0]}, food={food}, found path: {path is not None}")
    
    if path is None:
        return JsonResponse({'path': None, 'next': None})
        
    # Get next step if path exists
    next_pos = path[1] if len(path) > 1 else None
    
    return JsonResponse({
        'path': path,
        'next': next_pos
    })
