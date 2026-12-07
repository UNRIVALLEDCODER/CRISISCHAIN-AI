from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import json
from pathlib import Path
import httpx
import os
import tempfile
from datetime import datetime
from dotenv import load_dotenv
from disaster_engine import SimulationRequest, evaluate_cascading_failure

load_dotenv()

app = FastAPI(title="Local Weather App - Minimal")

# Prefer Groq for AI responses when configured, with OpenAI as a fallback.
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

# Allow CORS for local development so frontend served separately can call the API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # for local dev; restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Vercel functions can write only to their temporary filesystem.
DATA_DIR = (
    Path(tempfile.gettempdir()) / "crisischain-ai"
    if os.getenv("VERCEL") == "1"
    else Path(__file__).resolve().parents[1] / "data"
)
GEOCODE_CACHE_FILE = DATA_DIR / "geocode_cache.json"
DATA_DIR.mkdir(parents=True, exist_ok=True)

try:
    if GEOCODE_CACHE_FILE.exists():
        with GEOCODE_CACHE_FILE.open("r", encoding="utf-8") as f:
            GEOCODE_CACHE = json.load(f)
    else:
        GEOCODE_CACHE = {}
except Exception:
    GEOCODE_CACHE = {}

def save_geocode_cache():
    try:
        with GEOCODE_CACHE_FILE.open("w", encoding="utf-8") as f:
            json.dump(GEOCODE_CACHE, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print(f"Failed to save geocode cache: {e}")

class AIQuery(BaseModel):
    query: str
    lat: Optional[float] = None
    lon: Optional[float] = None
    location_name: Optional[str] = None

@app.get("/api/health")
def health():
    return {"ok": True, "time": datetime.utcnow().isoformat()}

@app.post("/api/disaster/simulate")
def simulate_disaster(req: SimulationRequest):
    """Agentic What-If Scenario Stress Testing: Evaluate cascading failure chain."""
    return evaluate_cascading_failure(req)

@app.get("/api/disaster/hotspots")
def disaster_hotspots():
    """Return high-vulnerability multi-hazard regional hotspots in India."""
    return {
        "hotspots": [
            {"id": "mumbai", "name": "Mumbai Metropolitan Region", "state": "Maharashtra", "lat": 19.076, "lon": 72.8777, "risk": "Urban Inundation & High Tide Surge", "vulnerability": "High"},
            {"id": "wayanad", "name": "Wayanad District", "state": "Kerala", "lat": 11.6854, "lon": 76.132, "risk": "Debris Flow & Slope Instability", "vulnerability": "Critical"},
            {"id": "joshimath", "name": "Chamoli / Joshimath Belt", "state": "Uttarakhand", "lat": 30.5574, "lon": 79.5663, "risk": "Glacial Outburst & Landslide", "vulnerability": "Critical"},
            {"id": "puri", "name": "Coastal Odisha (Puri / Paradip)", "state": "Odisha", "lat": 19.8135, "lon": 85.8312, "risk": "Tropical Cyclone & Storm Surge", "vulnerability": "High"},
            {"id": "guwahati", "name": "Brahmaputra Valley (Guwahati)", "state": "Assam", "lat": 26.1445, "lon": 91.7362, "risk": "Riverine Flood & Embankment Erosion", "vulnerability": "High"},
            {"id": "chennai", "name": "Chennai Coastal Basin", "state": "Tamil Nadu", "lat": 13.0827, "lon": 80.2707, "risk": "Cyclone Inundation & Drainage Choke", "vulnerability": "High"}
        ]
    }


@app.get("/api/weather/current")
async def current_weather(lat: float, lon: float):
    """Return normalized current weather for a given lat/lon using Open-Meteo."""
    try:
        url = (
            f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}"
            "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m"
            "&timezone=auto"
        )
        async with httpx.AsyncClient() as client:
            r = await client.get(url, timeout=10.0)
            r.raise_for_status()
            data = r.json()
            current = data.get("current") or {}
            result = {
                "temperature_c": current.get("temperature_2m"),
                "feels_like_c": current.get("apparent_temperature"),
                "humidity": current.get("relative_humidity_2m"),
                "precipitation": current.get("precipitation"),
                "windspeed_kph": current.get("wind_speed_10m"),
                "winddirection": current.get("wind_direction_10m"),
                "weathercode": current.get("weather_code"),
                "time": current.get("time"),
                "source": "open-meteo",
                "raw": current,
            }
            return result
    except httpx.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Upstream error: {e}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/weather/hourly")
async def hourly_forecast(lat: float, lon: float, hours: int = 24):
    """Return hourly forecast for the next N hours."""
    try:
        url = (
            f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}"
            f"&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m"
            f"&forecast_hours={min(hours, 168)}&timezone=auto"
        )
        async with httpx.AsyncClient() as client:
            r = await client.get(url, timeout=10.0)
            r.raise_for_status()
            data = r.json()
            hourly = data.get("hourly") or {}
            
            # Format hourly data
            times = hourly.get("time", [])
            temps = hourly.get("temperature_2m", [])
            humidity = hourly.get("relative_humidity_2m", [])
            precip_prob = hourly.get("precipitation_probability", [])
            weather_codes = hourly.get("weather_code", [])
            wind_speeds = hourly.get("wind_speed_10m", [])
            
            forecast = []
            for i in range(min(len(times), hours)):
                forecast.append({
                    "time": times[i],
                    "temperature_c": temps[i] if i < len(temps) else None,
                    "humidity": humidity[i] if i < len(humidity) else None,
                    "precipitation_probability": precip_prob[i] if i < len(precip_prob) else None,
                    "weather_code": weather_codes[i] if i < len(weather_codes) else None,
                    "wind_speed_kph": wind_speeds[i] if i < len(wind_speeds) else None,
                })
            
            return {"forecast": forecast, "source": "open-meteo"}
    except httpx.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Upstream error: {e}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/weather/charts")
async def weather_charts(lat: float, lon: float, hours: int = 24):
    """Return hourly precipitation (mm) and surface pressure (hPa) for charting.
    Uses Open-Meteo hourly forecast fields: precipitation and surface_pressure.
    Clearly labelled as FORECAST data — not past observations.
    """
    try:
        clamped = min(max(hours, 1), 168)
        url = (
            f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}"
            f"&hourly=precipitation,surface_pressure"
            f"&forecast_hours={clamped}&timezone=auto"
        )
        async with httpx.AsyncClient() as client:
            r = await client.get(url, timeout=10.0)
            r.raise_for_status()
            data = r.json()
            hourly = data.get("hourly") or {}

        times = hourly.get("time", [])
        precip = hourly.get("precipitation", [])
        pressure = hourly.get("surface_pressure", [])

        chart_data = []
        for i in range(min(len(times), clamped)):
            chart_data.append({
                "time": times[i],
                "precipitation_mm": precip[i] if i < len(precip) else None,
                "pressure_hpa": pressure[i] if i < len(pressure) else None,
            })

        return {
            "chart_data": chart_data,
            "source": "open-meteo",
            "data_type": "HOURLY_FORECAST",
            "disclaimer": "Values represent Open-Meteo 24-hour ahead hourly forecast, not retrospective observations.",
            "units": {"precipitation_mm": "mm", "pressure_hpa": "hPa"},
        }
    except httpx.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Upstream error: {e}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/weather/by-region")
async def weather_by_region(state: str, district: Optional[str] = None):
    """Geocode a state+district in India and return current weather.
    Uses multiple search strategies and fallbacks to ensure location is found.
    Example: /api/weather/by-region?state=Karnataka&district=Bengaluru
    """
    # Build search name
    name = f"{district} {state}" if district else state
    cache_key = f"geo:{name.lower()}"
    
    # Check cache first
    if cache_key in GEOCODE_CACHE:
        cached = GEOCODE_CACHE[cache_key]
        lat = float(cached["latitude"])
        lon = float(cached["longitude"])
        display_name = cached.get("display_name") or name
    else:
        # Try multiple geocoding strategies
        lat, lon, display_name = None, None, None
        
        try:
            async with httpx.AsyncClient() as client:
                # Strategy 1: Try Open-Meteo with full name
                geocode_url = "https://geocoding-api.open-meteo.com/v1/search"
                params = {"name": name, "country": "IN", "count": 5}
                r = await client.get(geocode_url, params=params, timeout=10.0)
                r.raise_for_status()
                results = r.json().get("results") or []
                
                # Filter results by state if we have district
                if results and district:
                    state_lower = state.lower()
                    for result in results:
                        admin1 = (result.get("admin1") or "").lower()
                        if state_lower in admin1 or admin1 in state_lower:
                            lat = float(result.get("latitude"))
                            lon = float(result.get("longitude"))
                            display_name = f"{result.get('name')}, {result.get('admin1', state)}, India"
                            break
                elif results:
                    # Just take first result if no district specified
                    result = results[0]
                    lat = float(result.get("latitude"))
                    lon = float(result.get("longitude"))
                    display_name = f"{result.get('name')}, {result.get('admin1', state)}, India"
                
                # Strategy 2: If Open-Meteo failed, try with just district name
                if not lat and district:
                    params = {"name": district, "country": "IN", "count": 5}
                    r = await client.get(geocode_url, params=params, timeout=10.0)
                    r.raise_for_status()
                    results = r.json().get("results") or []
                    
                    state_lower = state.lower()
                    for result in results:
                        admin1 = (result.get("admin1") or "").lower()
                        if state_lower in admin1 or admin1 in state_lower:
                            lat = float(result.get("latitude"))
                            lon = float(result.get("longitude"))
                            display_name = f"{result.get('name')}, {result.get('admin1', state)}, India"
                            break
                
                # Strategy 3: Fallback to Nominatim (more comprehensive database)
                if not lat:
                    nom_url = "https://nominatim.openstreetmap.org/search"
                    q = f"{district}, {state}, India" if district else f"{state}, India"
                    params2 = {"format": "json", "q": q, "limit": 1, "addressdetails": 1}
                    headers = {"User-Agent": "WeatherAI/1.0 (weather forecast app)"}
                    r2 = await client.get(nom_url, params=params2, headers=headers, timeout=10.0)
                    r2.raise_for_status()
                    nom = r2.json()
                    
                    if nom:
                        loc0 = nom[0]
                        lat = float(loc0.get("lat"))
                        lon = float(loc0.get("lon"))
                        display_name = loc0.get("display_name")
                
                # If still no results, raise error
                if not lat or not lon:
                    raise HTTPException(
                        status_code=404, 
                        detail=f"Location not found: {name}. Please check spelling and try again."
                    )
                
                # Cache the result
                GEOCODE_CACHE[cache_key] = {
                    "latitude": lat, 
                    "longitude": lon, 
                    "display_name": display_name
                }
                save_geocode_cache()
                
        except httpx.HTTPStatusError as e:
            raise HTTPException(
                status_code=502, 
                detail=f"Geocoding service error: {e.response.status_code}"
            )
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(
                status_code=500, 
                detail=f"Geocoding failed: {str(e)}"
            )
    
    # Now fetch weather data
    try:
        om_url = (
            f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}"
            "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m"
            "&timezone=auto"
        )
        async with httpx.AsyncClient() as client:
            r3 = await client.get(om_url, timeout=10.0)
            r3.raise_for_status()
            data = r3.json()
            current = data.get("current") or {}
            result = {
                "location": display_name,
                "latitude": lat,
                "longitude": lon,
                "temperature_c": current.get("temperature_2m"),
                "feels_like_c": current.get("apparent_temperature"),
                "humidity": current.get("relative_humidity_2m"),
                "precipitation": current.get("precipitation"),
                "windspeed_kph": current.get("wind_speed_10m"),
                "winddirection": current.get("wind_direction_10m"),
                "weathercode": current.get("weather_code"),
                "time": current.get("time"),
                "source": "open-meteo",
                "raw": current,
            }
            return result
    except HTTPException:
        raise
    except httpx.HTTPStatusError as e:
        raise HTTPException(
            status_code=502, 
            detail=f"Weather service error: {e.response.status_code}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=500, 
            detail=f"Failed to fetch weather data: {str(e)}"
        )


@app.get("/api/geocode/suggest")
async def geocode_suggest(state: str, q: str):
    """Return geocoding suggestions for a query constrained to India and optionally filtered by admin1 (state).
    Example: /api/geocode/suggest?state=Karnataka&q=Benga
    """
    if not q:
        raise HTTPException(status_code=400, detail="Missing query parameter 'q'")
    try:
        geocode_url = "https://geocoding-api.open-meteo.com/v1/search"
        params = {"name": q, "country": "IN", "count": 10}
        async with httpx.AsyncClient() as client:
            r = await client.get(geocode_url, params=params, timeout=10.0)
            r.raise_for_status()
            j = r.json()
            results = j.get("results") or []
            suggestions = []
            lower_state = (state or "").strip().lower()
            for item in results:
                # item fields: name, latitude, longitude, country, admin1, admin2 (varies)
                admin1 = (item.get("admin1") or "").strip().lower()
                name = item.get("name")
                display = item.get("name")
                if item.get("admin1"):
                    display = f"{item.get('name')}, {item.get('admin1')}"
                # If a state was provided, filter by admin1 equality or substring match
                if lower_state:
                    if lower_state in admin1 or admin1 in lower_state:
                        suggestions.append({"name": name, "display_name": display, "latitude": item.get("latitude"), "longitude": item.get("longitude"), "admin1": item.get("admin1")})
                else:
                    suggestions.append({"name": name, "display_name": display, "latitude": item.get("latitude"), "longitude": item.get("longitude"), "admin1": item.get("admin1")})
            return {"suggestions": suggestions}
    except httpx.HTTPStatusError as e:
        detail = f"Geocode upstream HTTP error: {e.response.status_code} for {e.request.url}"
        raise HTTPException(status_code=502, detail=detail)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

def get_weather_desc(code: int) -> str:
    codes = {
        0: "Clear sky ☀️",
        1: "Mainly clear 🌤️",
        2: "Partly cloudy ⛅",
        3: "Overcast ☁️",
        45: "Foggy 🌫️",
        48: "Depositing rime fog 🌫️",
        51: "Light drizzle 🌧️",
        53: "Moderate drizzle 🌧️",
        55: "Dense drizzle 🌧️",
        56: "Light freezing drizzle 🌧️",
        57: "Dense freezing drizzle 🌧️",
        61: "Slight rain 🌧️",
        63: "Moderate rain 🌧️",
        65: "Heavy rain 🌧️",
        66: "Light freezing rain 🌧️",
        67: "Heavy freezing rain 🌧️",
        71: "Slight snow ❄️",
        73: "Moderate snow ❄️",
        75: "Heavy snow ❄️",
        77: "Snow grains ❄️",
        80: "Slight rain showers 🌧️",
        81: "Moderate rain showers 🌧️",
        82: "Violent rain showers 🌧️",
        85: "Slight snow showers ❄️",
        86: "Heavy snow showers ❄️",
        95: "Thunderstorm 🌩️",
        96: "Thunderstorm with hail 🌩️",
        99: "Thunderstorm with heavy hail 🌩️",
    }
    return codes.get(code, "Clear/Partly Cloudy 🌤️")

@app.post("/api/ai/query")
async def ai_query(req: AIQuery):
    """Smart AI weather assistant that handles any weather-related question naturally."""
    q = req.query.strip().lower()
    weather = None
    hourly_data = None
    daily_data = None
    
    # Fetch comprehensive weather data if location provided
    if req.lat is not None and req.lon is not None:
        try:
            # Get current weather with full details + hourly forecast + 7-day daily forecast
            url = (
                f"https://api.open-meteo.com/v1/forecast?latitude={req.lat}&longitude={req.lon}"
                "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl,cloud_cover"
                "&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m"
                "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max"
                "&forecast_days=7&timezone=auto"
            )
            async with httpx.AsyncClient() as client:
                r = await client.get(url, timeout=10.0)
                r.raise_for_status()
                data = r.json()
                weather = data.get("current") or {}
                hourly_data = data.get("hourly") or {}
                daily_data = data.get("daily") or {}
        except Exception:
            weather = None
            hourly_data = None
            daily_data = None

    # Resolve display location name
    location_name = req.location_name
    if not location_name and req.lat is not None and req.lon is not None:
        for cache_key, val in GEOCODE_CACHE.items():
            try:
                if isinstance(val, dict) and abs(float(val.get("latitude", 0)) - req.lat) < 0.05 and abs(float(val.get("longitude", 0)) - req.lon) < 0.05:
                    location_name = val.get("display_name")
                    break
            except Exception:
                pass

    # Use a configured hosted model for intelligent, natural responses.
    ai_api_key = GROQ_API_KEY or OPENAI_API_KEY
    ai_endpoint = "https://api.groq.com/openai/v1/chat/completions" if GROQ_API_KEY else "https://api.openai.com/v1/chat/completions"
    ai_model = GROQ_MODEL if GROQ_API_KEY else "gpt-3.5-turbo"
    ai_provider = "groq" if GROQ_API_KEY else "openai"

    if ai_api_key and weather:
        try:
            # Build comprehensive weather context
            context_parts = [
                f"Location: {location_name or 'Current Location'}",
                "Current weather conditions:",
                f"- Temperature: {weather.get('temperature_2m')}°C (feels like {weather.get('apparent_temperature')}°C)",
                f"- Humidity: {weather.get('relative_humidity_2m')}%",
                f"- Wind: {weather.get('wind_speed_10m')} km/h from {weather.get('wind_direction_10m')}°",
                f"- Precipitation: {weather.get('precipitation', 0)} mm",
                f"- Cloud cover: {weather.get('cloud_cover', 0)}%",
                f"- Pressure: {weather.get('pressure_msl', 0)} hPa",
                f"- Weather code: {weather.get('weather_code')}"
            ]
            
            if daily_data and daily_data.get("time"):
                context_parts.append("Daily Forecast (Next 5-7 days):")
                times = daily_data.get("time", [])
                max_t = daily_data.get("temperature_2m_max", [])
                min_t = daily_data.get("temperature_2m_min", [])
                p_sum = daily_data.get("precipitation_sum", [])
                p_prob = daily_data.get("precipitation_probability_max", [])
                w_c = daily_data.get("weather_code", [])
                for idx in range(min(7, len(times))):
                    context_parts.append(
                        f"  Date {times[idx]}: Max {max_t[idx]}°C, Min {min_t[idx]}°C, Rain prob {p_prob[idx]}%, Rain sum {p_sum[idx]}mm, Condition code {w_c[idx]}"
                    )
            
            context = "\n".join(context_parts)
            
            async with httpx.AsyncClient() as client:
                headers = {"Authorization": f"Bearer {ai_api_key}", "Content-Type": "application/json"}
                body = {
                    "model": ai_model,
                    "messages": [
                        {
                            "role": "system",
                            "content": """You are CRISISCHAIN AI — an Agentic Disaster Incident Commander and Multi-Hazard Intelligence Officer.
You combine real-time atmospheric telemetry with geotechnical vulnerability, cascading infrastructure risk models, and NDMA operational guidelines.

When responding:
- Provide authoritative, structured disaster intelligence assessments.
- When asked about cascading failures, detail multi-hop propagation: Primary Trigger -> Secondary Hazards -> Infrastructure Outage -> Humanitarian Impact.
- Provide concrete NDMA-aligned Standard Operating Procedures (SOPs), evacuation guidance, and logistical recommendations for first responders and citizens.
- If the user asks a routine weather question, answer clearly, conversationally, and include safety considerations if conditions warrant.
- Format with markdown bullet points, bold headers, and concise metrics."""
                        },
                        {
                            "role": "user",
                            "content": f"{context}\n\nUser question: {req.query}\n\nProvide an authoritative disaster intelligence or weather assessment."
                        }
                    ],
                    "max_tokens": 350,
                    "temperature": 0.7,
                }
                resp = await client.post(ai_endpoint, json=body, headers=headers, timeout=15.0)
                resp.raise_for_status()
                j = resp.json()
                
                if isinstance(j, dict) and j.get("choices"):
                    answer = j["choices"][0].get("message", {}).get("content", "").strip()
                    if answer:
                        return {"answer": answer, "mode": ai_provider, "provenance": [ai_provider, "open-meteo"]}
        except Exception as e:
            print(f"{ai_provider.title()} call failed: {e}")
            # Fall through to rule-based

    # Enhanced rule-based responses - handle ANY weather question
    if not weather:
        return {
            "answer": "I need a location to provide weather insights. Please select a location first, then ask me anything about the weather!",
            "mode": "rule-based",
            "provenance": []
        }
    
    # Extract weather data
    temp = weather.get("temperature_2m", 0)
    feels_like = weather.get("apparent_temperature", temp)
    humidity = weather.get("relative_humidity_2m", 0)
    wind_speed = weather.get("wind_speed_10m", 0)
    wind_direction = weather.get("wind_direction_10m", 0)
    precipitation = weather.get("precipitation", 0)
    weather_code = weather.get("weather_code", 0)
    cloud_cover = weather.get("cloud_cover", 0)
    pressure = weather.get("pressure_msl", 0)
    
    # Calculate rain probability and temperature trends from hourly data
    will_rain = False
    max_precip_prob = 0
    avg_precip_prob = 0
    temp_trend = "stable"
    
    if hourly_data:
        if hourly_data.get("precipitation_probability"):
            precip_probs = hourly_data.get("precipitation_probability", [])[:12]
            max_precip_prob = max(precip_probs) if precip_probs else 0
            avg_precip_prob = sum(precip_probs) / len(precip_probs) if precip_probs else 0
            will_rain = max_precip_prob > 40
        
        if hourly_data.get("temperature_2m"):
            temps = hourly_data.get("temperature_2m", [])[:6]
            if len(temps) >= 2:
                if temps[-1] > temps[0] + 2:
                    temp_trend = "rising"
                elif temps[-1] < temps[0] - 2:
                    temp_trend = "falling"
    
    answer = None
    loc_str = location_name or "your current location"

    # 0. Disaster & Cascading Risk Queries
    disaster_keywords = ["disaster", "cascade", "cascading", "flood", "landslide", "cyclone", "hazard", "risk", "evacuate", "evacuation", "sop", "threat", "emergency", "danger", "sitrep"]
    if any(keyword in q for keyword in disaster_keywords):
        threat_level = "CRITICAL (RED ALERT)" if (precipitation > 50 or wind_speed > 60) else "ELEVATED (ORANGE ALERT)" if (precipitation > 20 or wind_speed > 35 or temp > 40) else "MODERATE (YELLOW ADVISORY)" if precipitation > 5 else "NORMAL (GREEN)"
        hop1 = "Surface Inundation Trigger" if precipitation > 20 else "High Wind Impact" if wind_speed > 35 else "Nominal Atmospheric Baseline"
        hop2 = "Lowland Drain Surcharge & Soil Saturation" if precipitation > 20 else "Overhead Line Strain" if wind_speed > 35 else "Stable Hydrology"
        hop3 = "Substation Electrical De-energization & Road Blockage" if (precipitation > 20 or wind_speed > 35) else "Uninterrupted Infrastructure"
        
        answer = (
            f"🚨 **CRISISCHAIN AI Incident Command Assessment for {loc_str}**\n\n"
            f"- **National Alert Level:** {threat_level}\n"
            f"- **Observed Metrics:** {temp}°C, {humidity}% humidity, {precipitation}mm precipitation, {wind_speed} km/h wind gusts\n\n"
            f"**Cascading Failure Analysis:**\n"
            f"1. *Inception Trigger:* {hop1}\n"
            f"2. *Secondary Hazard:* {hop2}\n"
            f"3. *Tertiary Infrastructure Stress:* {hop3}\n\n"
            f"**Tactical Action Directive:**\n"
            f"{'Activate District Emergency Operations Center (DEOC). Evacuate basements and stage NDRF rescue boats.' if ('CRITICAL' in threat_level or 'ELEVATED' in threat_level) else 'Maintain standard meteorological vigilance. Drainage and infrastructure capacity are nominal.'}"
        )

    # 1. Location queries ("whats my location", "where am i", etc.)
    location_keywords = ["location", "where am i", "where is", "my location", "city", "state", "district", "place", "where"]
    if not answer and any(keyword in q for keyword in location_keywords):
        answer = f"📍 Your currently selected location is **{loc_str}**.\n\nCurrent conditions here: {temp}°C (feels like {feels_like}°C), {humidity}% humidity with {get_weather_desc(weather_code)}."

    # 2. Multi-day / Forecast queries ("next 5 days", "5 day forecast", "weekly", "tomorrow", etc.)
    forecast_keywords = ["5 day", "5 days", "7 day", "7 days", "next 5", "next 7", "forecast", "weekly", "next week", "upcoming", "tomorrow", "future", "daily", "days"]
    if not answer and any(keyword in q for keyword in forecast_keywords):
        if daily_data and daily_data.get("time"):
            times = daily_data.get("time", [])
            max_temps = daily_data.get("temperature_2m_max", [])
            min_temps = daily_data.get("temperature_2m_min", [])
            precip_sums = daily_data.get("precipitation_sum", [])
            precip_probs = daily_data.get("precipitation_probability_max", [])
            w_codes = daily_data.get("weather_code", [])

            lines = [f"📅 **5-Day Weather Forecast for {loc_str}:**\n"]
            from datetime import datetime as dt
            days_count = min(5, len(times))
            for i in range(days_count):
                date_str = times[i]
                try:
                    d_obj = dt.strptime(date_str, "%Y-%m-%d")
                    day_label = "Today" if i == 0 else ("Tomorrow" if i == 1 else d_obj.strftime("%a, %b %d"))
                except Exception:
                    day_label = date_str
                
                t_max = max_temps[i] if i < len(max_temps) else "N/A"
                t_min = min_temps[i] if i < len(min_temps) else "N/A"
                p_prob = precip_probs[i] if i < len(precip_probs) else 0
                p_sum = precip_sums[i] if i < len(precip_sums) else 0
                wc = w_codes[i] if i < len(w_codes) else 0
                desc = get_weather_desc(wc)

                lines.append(f"• **{day_label}**: Max {t_max}°C / Min {t_min}°C | {desc} | Rain: {p_prob}% ({p_sum}mm)")
            
            answer = "\n".join(lines)
        else:
            answer = f"Detailed 5-day forecast data is currently unavailable for {loc_str}. Current temperature is {temp}°C."

    # 3. Rain/precipitation queries
    rain_keywords = ["rain", "raining", "rainy", "umbrella", "wet", "precipitation", "drizzle", "shower", "downpour", "pour"]
    if not answer and any(keyword in q for keyword in rain_keywords):
        if precipitation > 0:
            answer = f"Yes, it's currently raining in {loc_str} with {precipitation}mm of precipitation. "
            if max_precip_prob > 60:
                answer += f"And it's likely to continue - {max_precip_prob}% chance in the next 12 hours. "
            answer += "I recommend carrying an umbrella and wearing waterproof clothing."
        elif will_rain:
            answer = f"Not raining right now in {loc_str}, but there's a {max_precip_prob}% chance of rain in the next 12 hours (average {avg_precip_prob:.0f}%). "
            if max_precip_prob > 70:
                answer += "Better carry an umbrella - rain is very likely!"
            else:
                answer += "You might want to carry an umbrella just in case."
        else:
            answer = f"No rain expected in {loc_str}! Current conditions are clear with only a {max_precip_prob}% chance of rain. "
            if cloud_cover > 50:
                answer += f"Though it's {cloud_cover}% cloudy, precipitation is unlikely."
            else:
                answer += "You can leave the umbrella at home."

    # 4. Temperature queries
    temp_keywords = ["temperature", "hot", "cold", "warm", "cool", "degree", "celsius", "heat", "freeze", "freezing"]
    if not answer and any(keyword in q for keyword in temp_keywords):
        answer = f"The temperature in {loc_str} is {temp}°C (feels like {feels_like}°C). "
        
        if temp_trend == "rising":
            answer += "It's getting warmer. "
        elif temp_trend == "falling":
            answer += "It's getting cooler. "
        
        if temp > 35:
            answer += "Very hot! Stay hydrated, wear light clothing, and avoid direct sun during peak hours."
        elif temp > 28:
            answer += "Warm weather. Light, breathable clothing recommended. Don't forget sunscreen and stay hydrated!"
        elif temp > 20:
            answer += "Pleasant temperature - perfect for outdoor activities. Light layers recommended."
        elif temp > 10:
            answer += "Cool weather. Consider wearing a light jacket or sweater."
        elif temp > 0:
            answer += "Cold! Dress warmly with layers, jacket, and possibly a scarf."
        else:
            answer += "Freezing temperatures! Bundle up with heavy winter clothing."

    # 5. Wind queries
    wind_keywords = ["wind", "windy", "breeze", "breezy", "gust", "blow", "blowing"]
    if not answer and any(keyword in q for keyword in wind_keywords):
        directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
        direction_index = round(wind_direction / 22.5) % 16
        wind_dir_text = directions[direction_index]
        
        answer = f"Wind in {loc_str} is blowing at {wind_speed} km/h from the {wind_dir_text} ({wind_direction}°). "
        
        if wind_speed > 40:
            answer += "Very windy! Secure loose objects, be cautious outdoors."
        elif wind_speed > 25:
            answer += "Moderately windy. You'll feel a noticeable breeze."
        elif wind_speed > 10:
            answer += "Light breeze. Pleasant conditions with gentle wind."
        else:
            answer += "Calm conditions with minimal wind."

    # 6. Clothing queries
    clothing_keywords = ["wear", "clothing", "clothes", "dress", "outfit", "jacket", "coat", "shirt", "pants"]
    if not answer and any(keyword in q for keyword in clothing_keywords):
        recommendations = []
        if temp > 30:
            recommendations.append("light, breathable fabrics like cotton or linen")
        elif temp > 20:
            recommendations.append("comfortable casual wear")
        elif temp > 10:
            recommendations.append("sweater or hoodie")
        else:
            recommendations.append("heavy winter coat and warm layers")
        
        if will_rain or precipitation > 0:
            recommendations.append("waterproof jacket or umbrella")
        
        answer = f"Based on conditions in {loc_str} ({temp}°C, feels like {feels_like}°C), I recommend: {', '.join(recommendations)}."

    # 7. Activity/outdoor queries
    activity_keywords = ["activity", "activities", "do", "plan", "outdoor", "outside", "go out", "outing", "picnic", "hike", "walk", "run", "exercise", "sport"]
    if not answer and any(keyword in q for keyword in activity_keywords):
        if precipitation > 0 or will_rain:
            answer = f"Rain {'is falling' if precipitation > 0 else 'is likely'} in {loc_str} ({max_precip_prob}% chance). Indoor activities recommended."
        elif temp > 35:
            answer = f"Very hot in {loc_str} ({temp}°C). Swimming or indoor AC activities recommended."
        else:
            answer = f"Great weather in {loc_str}! Perfect for outdoor sports, walking, or park visits."

    # 8. Cloud/sky queries
    cloud_keywords = ["cloud", "cloudy", "overcast", "sky", "clear", "sunny", "sun"]
    if not answer and any(keyword in q for keyword in cloud_keywords):
        if cloud_cover < 20:
            answer = f"Clear skies in {loc_str} with only {cloud_cover}% cloud cover."
        elif cloud_cover < 80:
            answer = f"Partly cloudy in {loc_str} with {cloud_cover}% cloud cover."
        else:
            answer = f"Overcast in {loc_str} with {cloud_cover}% cloud cover."

    # 9. Humidity queries
    humidity_keywords = ["humid", "humidity", "muggy", "sticky", "damp", "moisture"]
    if not answer and any(keyword in q for keyword in humidity_keywords):
        answer = f"Humidity in {loc_str} is at {humidity}%."

    # 10. Pressure queries
    pressure_keywords = ["pressure", "barometric", "atmospheric"]
    if not answer and any(keyword in q for keyword in pressure_keywords):
        answer = f"Atmospheric pressure in {loc_str} is {pressure} hPa."

    # General summary fallthrough
    if not answer:
        answer = f"Current weather for **{loc_str}**: {temp}°C (feels like {feels_like}°C), {humidity}% humidity, {wind_speed} km/h wind. Condition: {get_weather_desc(weather_code)}.\n\nAsk me about location details, 5-day forecast, rain chances, clothing recommendations, or activities!"

    return {"answer": answer, "mode": "rule-based", "provenance": ["open-meteo"]}



