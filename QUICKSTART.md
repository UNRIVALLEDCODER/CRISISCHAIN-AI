# Quick Start

## Requirements

- Python 3.11 or newer
- Node.js 18 or newer with npm
- Internet access for live weather and geocoding data

## Install

From the project root on Windows, run:

```powershell
setup.bat
```

Or install dependencies manually:

```powershell
python -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
cd frontend
npm ci
```

## Run

Open two terminals in the project root.

**Terminal 1 — backend**

```powershell
backend\.venv\Scripts\python.exe -m uvicorn main:app --app-dir backend --reload --port 8000
```

**Terminal 2 — frontend**

```powershell
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The API documentation is at [http://localhost:8000/docs](http://localhost:8000/docs).

On Windows, you can also run `start-backend.bat` and `start-frontend.bat` in separate terminals after setup.

## AI provider configuration

The app uses its built-in response fallback unless an AI provider is configured. Copy `backend/.env.example` to `backend/.env`, then set `GROQ_API_KEY` or `OPENAI_API_KEY`. Keep real keys out of Git.

## Tests

Start the backend first, then run its endpoint test script:

```powershell
cd backend
python test_all.py
```

Run the frontend checks separately:

```powershell
cd frontend
npm run lint
npm run build
```

For project capabilities, architecture, and limitations, see [README.md](README.md) and [ARCHITECTURE.md](ARCHITECTURE.md).
