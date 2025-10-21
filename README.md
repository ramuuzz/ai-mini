AI Snake Game (Django + A* AI)

This is a minimal Django project that serves a browser-based Snake game where the snake is controlled by an A* pathfinding algorithm. Features:

- Django backend with user authentication (login/register) and a HighScore model.
- Frontend HTML/CSS/JavaScript using canvas. The AI uses A* to plan a path to the food.
- SQLite database (Django default) to store users and highscores.

Quick start (Windows / bash):

1. Create and activate a virtualenv (optional but recommended):

```bash
python -m venv .venv
source .venv/Scripts/activate
```

2. Install requirements:

```bash
pip install -r requirements.txt
```

3. Run migrations and create a superuser:

```bash
python manage.py migrate
python manage.py createsuperuser
```

4. Run the dev server:

```bash
python manage.py runserver
```

5. Open http://127.0.0.1:8000/ in your browser.

Notes:
- This is intentionally minimal and written for clarity. Improvements can include better AI handling, obstacles, mobile UI, tests, and Docker support.
