# Forecasting Questions App

Full-stack app to create forecasting questions and draw probability distributions.

## Tech Stack
- Backend: Django + Django REST Framework
- Frontend: React + TypeScript (Vite)
- Charts: Chart.js (via react-chartjs-2)
- Styling: TailwindCSS
- HTTP: Axios

## Quickstart

### 1) Backend (Django)
```
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```
API base URL: `http://127.0.0.1:8000/api/`

### 2) Frontend (Vite)
Dev mode with proxy to `/api` (expects backend at 8000):
```
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173/` in your browser.

If you prefer a production build and a static server:
```
cd frontend
npm install
npm run build
# Serve the built files from dist/ with any static server, e.g.:
python3 -m http.server 5173 --directory dist
```
Note: When serving a static build, Vite's dev proxy is not active. Ensure the frontend points to an absolute API URL (see below).

## Configuration

- Vite proxy: `frontend/vite.config.ts` proxies `/api` to `http://localhost:8000` in dev.
- Axios base URL: `frontend/src/api/client.ts`.
  - For dev with proxy: `baseURL: '/api'` (default).
  - For static build (no proxy): set to the backend address, e.g.
    ```ts
    export const api = axios.create({
      baseURL: 'http://127.0.0.1:8000/api',
      headers: { 'Content-Type': 'application/json' },
    })
    ```

## API Endpoints
- `GET /api/questions` – list questions
- `POST /api/questions` – create question `{ title, description? }`
- `GET /api/questions/:id` – question detail (includes `latest_distribution`)
- `POST /api/distributions` – save distribution `{ question, data: [{x,y}] }`

## How it works
1. Create questions on the list page (title required, description optional).
2. Open a question detail page to draw a probability curve (x=0..100, y∈[0,1]).
3. Click "Save Distribution" to persist the drawn points. The latest saved curve is displayed alongside the question.

## Validation
- Backend:
  - Question title required (trimmed, ≤255).
  - Distribution data must be a non-empty list of points with `x∈[0,100]`, `y∈[0,1]`.
- Frontend:
  - Question form validates title presence/length.
  - Distribution save checks that at least one `y>0` and all `y∈[0,1]`.

## Testing
- Backend tests (Django):
```
cd backend
source .venv/bin/activate
python manage.py test
```
- Frontend tests (Vitest + RTL):
```
cd frontend
npm install
npm run test
```

## Troubleshooting
- Port already in use:
  - Backend: `python manage.py runserver 127.0.0.1:8001`
  - Frontend dev server: run with `--port` (e.g., 5174) or change in `vite.config.ts`.
- Static build cannot reach API:
  - Use absolute `baseURL` in `src/api/client.ts` (see Configuration), rebuild, and re-serve `dist/`.
- Node permission/cache issues:
  - Consider using a project-local npm cache: `npm install --cache ./.npm-cache`.

## Project Structure
- Backend: `config/` (settings, URLs) and `core/` (models, serializers, views, urls).
- Frontend: `src/api`, `src/components`, `src/pages`, `src/types`.

## Notes & Simplifications
- SQLite for local development.
- Latest distribution only is embedded in question detail for simplicity.
- The interactive drawing uses Chart.js events; we map pointer position to the fixed x-domain and clamp y to [0,1].
