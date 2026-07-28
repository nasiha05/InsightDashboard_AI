# InsightBoard AI

InsightBoard AI is a professional full-stack business intelligence dashboard for uploading CSV or Excel datasets, generating automated visualizations, surfacing AI-style business insights, and exporting reports.

## Tech Stack

- Frontend: React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, React Router, Recharts, TanStack Query, React Hook Form, Zod, Lucide React
- Backend: FastAPI, Python, Pandas, NumPy, Pydantic, Uvicorn
- Database: SQLite

## Features

- Premium responsive SaaS dashboard with light and dark mode
- Login page UI, professional sidebar, top navigation, search, notifications, and profile entry
- KPI cards, AI summary, recent uploads, activity feed, and Recharts visualizations
- Dataset upload workflow with CSV/XLSX validation UI, progress, preview, column detection, missing values, duplicates, and type detection
- Data explorer with global search, filters, charting, statistics, and correlation matrix
- AI insights page with executive summaries, recommendations, anomaly notes, and natural language question UI
- Reports page for PDF and CSV-style export workflows
- FastAPI endpoints for upload, datasets, statistics, charts, AI insights, summaries, and data chat

## Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

## Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Open `http://127.0.0.1:8000/docs` for the API documentation.

## API Overview

- `GET /health`
- `POST /upload`
- `GET /dataset`
- `GET /datasets`
- `GET /statistics`
- `GET /charts`
- `GET /insights`
- `GET /summary`
- `POST /ask`

The same application endpoints are also available under `/api/...`.

## Project Structure

```text
backend/
  app/
    api/
    core/
    db/
    schemas/
    services/
frontend/
  src/
    components/
    data/
    pages/
    types/
```

## License

MIT
