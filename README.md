# AI Talent Pool Analysis

Scrape AI company job boards, extract skills/tools, and visualize talent demand patterns across leading AI companies.

## Features

- Scrapes job listings from 8 top AI companies (Anthropic, DeepMind, OpenAI, X-AI, Cursor, Synthesia, ElevenLabs, Lovable)
- Extracts skills and technologies from job descriptions
- Visualizes skill demand with interactive D3 charts
- Company comparison analytics
- Filter jobs by company, department, remote status

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite, D3.js |
| Backend | FastAPI, Python 3.11+, httpx, Playwright |
| Design | Electric Dark theme, Urbanist font |

## Quick Start

### Backend

```bash
cd backend
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
playwright install chromium  # For OpenAI/ElevenLabs scrapers

uvicorn src.main:app --port 8012 --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3012

### Run a Scrape

```bash
# Scrape all companies
curl -X POST http://localhost:8012/api/scraper/run

# Scrape single company
curl -X POST http://localhost:8012/api/scraper/run/anthropic
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/jobs` | GET | List jobs (filterable) |
| `/api/companies` | GET | All companies with stats |
| `/api/skills/ranking` | GET | Skills sorted by frequency |
| `/api/analytics/overview` | GET | Dashboard summary |
| `/api/scraper/run` | POST | Trigger full scrape |

## Ports

- Frontend: 3012
- Backend: 8012

## License

MIT
