# CRISISCHAIN AI

**Explore how hazards can cascade. Make prevention easier to plan.**

CRISISCHAIN AI is an experimental disaster-intelligence dashboard focused on India. It brings regional weather context, hazard visualizations, and configurable cascading-risk scenarios into one interface to help users explore potential impacts and preventive actions.

> **Prototype notice:** This project is for exploration and demonstration. Scenario outputs, risk scores, exposure figures, hotspots, and recommendations are illustrative application outputs—not official forecasts, verified impact estimates, or emergency instructions. Do not use them to make real-world safety decisions.

## What it includes

- **Disaster command center** with weather context, threat summaries, alerts, and preventive-action checklists.
- **Interactive map** with district boundaries, selected locations, and example multi-hazard hotspots.
- **Cascading-hazard scenarios** that show a modeled progression from weather conditions to infrastructure and community lifelines.
- **Weather intelligence** with current conditions, hourly forecasts, and charts from Open-Meteo.
- **AI assistant** with an optional Groq or OpenAI-compatible provider integration and a rule-based fallback.
- **Situation report export** and location search for supported Indian states and districts.

## Technology

| Area | Technologies |
| --- | --- |
| Frontend | React 19, Vite, Leaflet, Recharts, Framer Motion |
| Backend | Python, FastAPI, Pydantic, httpx |
| Data and services | Open-Meteo weather API, Nominatim geocoding fallback, optional Groq/OpenAI API |

## Run locally

### Requirements

- Python 3.11 or newer
- Node.js 18 or newer and npm
- Internet access for live weather and geocoding services

### Install

In the project root on Windows, run `setup.bat`, or install dependencies manually:

```powershell
python -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
cd frontend
npm ci
```

### Start

Open two terminals from the project root:

```powershell
# Terminal 1: API
backend\.venv\Scripts\python.exe -m uvicorn backend.main:app --app-dir backend --reload --port 8000
```

```powershell
# Terminal 2: web app
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The Vite development server proxies `/api` requests to the backend on port `8000`. Interactive API documentation is available at [http://localhost:8000/docs](http://localhost:8000/docs).

Windows launch scripts are also provided: run `start-backend.bat` and `start-frontend.bat` in separate terminals after setup.

## Configuration

The application works without an AI-provider key; AI responses use the built-in fallback. To enable provider-backed responses, copy `backend/.env.example` to `backend/.env` and add a key for either provider:

```dotenv
GROQ_API_KEY=your-groq-api-key
GROQ_MODEL=llama-3.3-70b-versatile
# Optional fallback when Groq is not configured:
# OPENAI_API_KEY=your-openai-api-key
```

Never commit `.env` files or real API keys. For a separately hosted frontend and API, set `VITE_API_URL` to the backend base URL when building the frontend.

## API overview

- `GET /api/health` — service health
- `GET /api/disaster/hotspots` — example regional hotspots
- `POST /api/disaster/simulate` — illustrative cascading-hazard scenario
- `GET /api/weather/current` and `/api/weather/hourly` — weather by coordinates
- `GET /api/weather/by-region` and `/api/geocode/suggest` — regional weather and location suggestions
- `POST /api/ai/query` — assistant query

For request schemas and interactive examples, run the backend and visit `/docs`.

## Project layout

```text
backend/       FastAPI service and cascading-hazard engine
frontend/      React application
data/          Runtime geocoding cache (not committed)
```

## Development checks

```powershell
# Backend tests
cd backend
python test_all.py

# Frontend lint and production build
cd ..\frontend
npm test
npm run lint
npm run build
```

The backend test script includes endpoint checks that expect a running API and network access to upstream services. The GitHub Actions workflow runs the backend tests and frontend production build.

## Data attribution

The district boundary GeoJSON assets are derived from the geoBoundaries India ADM2 dataset. See [`frontend/public/data/README.md`](frontend/public/data/README.md) for source details, attribution, and the reported dataset license. Review upstream terms before redistributing derived boundary data.

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for development and contribution guidance.

## License

No project license is currently included. Unless the project owner adds one, the source code is not granted an open-source reuse license.
