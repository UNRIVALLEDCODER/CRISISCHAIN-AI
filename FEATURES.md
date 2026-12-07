# Features

CRISISCHAIN AI is an experimental disaster-intelligence dashboard focused on India. The features below describe the current application; risk and scenario outputs are illustrative and are not official forecasts or emergency guidance.

## Dashboard and intelligence

- Command-center view with selected-location weather context and rule-based threat summaries.
- Interactive district map with district boundaries, selected locations, and example regional hotspots.
- Weather intelligence views for current conditions, hourly forecast data, and charts.
- Alerts and preventive-action checklists based on the information available to the application.
- Light and dark themes, responsive layouts, and atmospheric display settings.

## Cascading-hazard scenarios

- Launch example cloudburst, cyclone, and slope-instability scenarios.
- Adjust modeled inputs such as rainfall, wind, soil saturation, and reservoir fill.
- Inspect the resulting cascade stages, threat score, example infrastructure exposures, and suggested actions.
- Explore the calculations in `backend/disaster_engine.py` and the frontend model in `frontend/src/data/disasterModel.js`.

The scenario engine uses hand-authored deterministic rules. Scores, impact timing, exposure figures, hotspots, and recommendations are not validated predictions or measured real-world data.

## Assistant and reporting

- Ask natural-language questions through the disaster assistant.
- Use the built-in response fallback without a provider credential; optionally configure Groq or OpenAI-compatible API access.
- Export a situation report as a PDF from the frontend.

## Integrations

- Open-Meteo for weather information.
- External geocoding services for supported location searches.
- geoBoundaries-derived India district geometry for map visualization; attribution and dataset details are in `frontend/public/data/README.md`.

## API

- `GET /api/health`
- `GET /api/disaster/hotspots`
- `POST /api/disaster/simulate`
- `GET /api/weather/current`
- `GET /api/weather/hourly`
- `GET /api/weather/charts`
- `GET /api/weather/by-region`
- `GET /api/geocode/suggest`
- `POST /api/ai/query`

Run the backend and visit `/docs` for interactive API documentation.
