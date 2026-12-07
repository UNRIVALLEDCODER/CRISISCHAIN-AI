# Architecture

CRISISCHAIN AI is a browser-based disaster-intelligence prototype with a React frontend and a FastAPI backend. The frontend combines live weather context with rule-based assessments and illustrative scenario simulations.

## Components

```text
Browser
└── React + Vite frontend
    ├── Command center, alerts, preventive actions
    ├── Weather and district map views
    ├── Scenario simulator and cascade visualization
    └── API requests
        └── FastAPI backend
            ├── Weather and geocoding integrations
            ├── Optional AI-provider integration
            └── Cascading-hazard scenario engine
```

### Frontend

The single-page application is in `frontend/src`. `App.jsx` coordinates the command-center views, location selection, weather requests, and scenario simulations. The Vite development server proxies `/api` requests to the local backend on port `8000`. Set `VITE_API_URL` when the frontend must call a separately hosted API.

The map uses district boundary GeoJSON under `frontend/public/data`; see that directory's README for dataset attribution and limitations. The application also includes a PDF situation-report export utility.

### Backend

The FastAPI application is in `backend/main.py`; the cascading scenario model is in `backend/disaster_engine.py`. The API provides health, weather, geocoding, AI-query, hotspot, and scenario-simulation endpoints. FastAPI exposes interactive API documentation at `/docs`.

Weather data is requested from Open-Meteo. Location lookup uses configured application data and external geocoding services. An optional Groq or OpenAI-compatible provider can enhance AI responses; without a provider key, the application uses its built-in fallback. The geocoding cache is stored under the root `data/` directory during local development and under the runtime temporary directory on Vercel; neither cache is source-controlled or durable on Vercel.

## Scenario model and limitations

The scenario engine accepts rainfall, wind, soil-saturation, reservoir, and scenario-type inputs. It applies deterministic, hand-authored calculations to produce a threat score, cascade nodes, illustrative infrastructure risks, and recommendations. These values are not calibrated forecasts, validated exposure estimates, or official hazard data. The hotspot examples are also application-provided examples, not a live authoritative feed.

Treat all outputs as demonstration material only. This prototype is not an emergency-response system and must not be used for operational decisions.

## Local development

See [QUICKSTART.md](QUICKSTART.md) for setup and run instructions. Keep API credentials in an untracked `backend/.env` file.
