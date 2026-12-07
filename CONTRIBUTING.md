# Contributing to CRISISCHAIN AI

Thank you for your interest in improving CRISISCHAIN AI. Contributions that improve usability, reliability, accessibility, and the transparency of modeled outputs are welcome.

## Before you begin

- Check existing issues before reporting a bug or proposing a change.
- Include reproduction steps, expected behavior, and relevant logs or screenshots in bug reports.
- Keep scenario and risk outputs clearly labeled; do not present illustrative calculations as authoritative forecasts or emergency guidance.

## Development setup

Requirements: Python 3.11 or newer, Node.js 18 or newer, npm, and internet access for live external data.

From the project root on Windows:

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

Run the API and frontend in separate terminals from the project root:

```powershell
# Backend
backend\.venv\Scripts\python.exe -m uvicorn main:app --app-dir backend --reload --port 8000
```

```powershell
# Frontend
cd frontend
npm run dev
```

Optional AI-provider credentials belong in `backend/.env`, which must never be committed.

## Checks

Start the backend before running its endpoint checks:

```powershell
cd backend
python test_all.py
```

Run frontend lint and build checks:

```powershell
cd frontend
npm run lint
npm run build
```

## Pull requests

- Use a focused branch and a concise, imperative commit message.
- Explain the user-visible change and how it was validated.
- Include tests for new behavior and screenshots for meaningful UI changes.
- Keep changes consistent with the existing JavaScript and Python styles.
