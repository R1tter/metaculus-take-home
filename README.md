# Forecasting Questions App

Full-stack app to create forecasting questions and draw probability distributions.

## Requirements
- Backend: Django + DRF
- Frontend: React + TypeScript (Vite)
- Charts: Chart.js via react-chartjs-2
- Styling: TailwindCSS

## Running locally

### Backend
```
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```
The API will be available at `http://localhost:8000/api/`.

### Frontend
```
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173/` in your browser.

## API Endpoints
- `GET /api/questions` – list questions
- `POST /api/questions` – create question `{ title, description? }`
- `GET /api/questions/:id` – question detail, includes `latest_distribution`
- `POST /api/distributions` – save distribution `{ question, data: [{x,y}] }`

## Architecture decisions
- SQLite for simplicity. Switchable via Django settings if needed.
- `Question` and `Distribution` models. Distribution `data` stored as JSON array of points.
- Question detail includes only the latest distribution to satisfy UI needs while keeping API simple.
- CORS enabled for local dev and proxied via Vite `/api`.
- Frontend structured as `src/api`, `src/components`, `src/pages`, `src/types`.
- Interactive drawing uses Chart.js events. We map mouse position to \(x\) index and \(y\in[0,1]\).

## How the app works (end-to-end)
1. On the list page, user creates questions. Frontend calls `POST /api/questions`.
2. The list page fetches `GET /api/questions` and displays all questions.
3. On the detail page, a Chart.js line chart appears. The user clicks/drags to draw probability values along a fixed domain (0–100).
4. Clicking "Save Distribution" sends `{questionId, points}` to `POST /api/distributions`.
5. The backend stores the distribution and the detail page refreshes `GET /api/questions/:id` showing the latest saved distribution.

## Libraries used and why
- Django REST Framework: quick, reliable REST APIs with serializers and generic views.
- django-cors-headers: CORS during local development.
- React + Vite + TypeScript: fast DX, type safety, and modern tooling.
- Chart.js + react-chartjs-2: robust charting with React integration and event hooks for interaction.
- Axios: ergonomic HTTP client with interceptors capability.
- TailwindCSS: rapid, consistent styling.

## Data flow
- Frontend -> Backend: Axios hits `/api` endpoints (Vite proxy to `localhost:8000`).
- Backend models: `Question(id, title, description)`, `Distribution(id, question_id, data)`.
- Question detail serializer embeds `latest_distribution` for immediate display.
- Distribution `data` is an ordered list of `{x, y}` points forming the curve drawn by the user.
