# AI Talent Pool Analysis

## Project Overview

| Attribute | Value |
|-----------|-------|
| Purpose | Scrape AI company job boards, extract skills/tools, visualize talent demand |
| Frontend | React 18 + TypeScript + Vite |
| Backend | FastAPI + Python 3.10+ |
| Frontend Port | 3012 |
| Backend Port | 8012 |
| Design System | Electric Dark |
| Fonts | Urbanist (headers), Berkeley Mono (figures/stats) |

## Quick Start

### Backend
```bash
cd backend
source venv/bin/activate
uvicorn src.main:app --reload --port 8012
```

### Frontend
```bash
cd frontend
npm run dev
```

## Target Companies

| Company | Platform | URL |
|---------|----------|-----|
| Google DeepMind | Greenhouse | job-boards.greenhouse.io/deepmind |
| OpenAI | Custom | openai.com/careers/search/ |
| Anthropic | Greenhouse | job-boards.greenhouse.io/anthropic |
| Cursor | Custom | cursor.com/careers |
| X-AI | Greenhouse | job-boards.greenhouse.io/xai |
| Synthesia | Ashby | jobs.ashbyhq.com/synthesia/ |
| ElevenLabs | Custom | elevenlabs.io/careers |
| Lovable | Ashby | jobs.ashbyhq.com/lovable |

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/jobs` | GET | List jobs (filterable) |
| `/api/jobs/{id}` | GET | Single job details |
| `/api/companies` | GET | All companies with stats |
| `/api/skills/ranking` | GET | Skills sorted by frequency |
| `/api/analytics/overview` | GET | Dashboard summary |
| `/api/scraper/run` | POST | Trigger full scrape |

## Data Storage

```
backend/data/
├── jobs/           # Raw scraped jobs per company
├── normalized/     # Processed with extracted skills
├── aggregated/     # Combined analytics
└── taxonomy/       # Skill definitions
```

## Design System

### Colors
```css
--bg-primary: #0a0a0f
--bg-secondary: #12121a
--bg-tertiary: #1a1a24
--accent-primary: #00d4ff
--accent-secondary: #7c3aed
--text-primary: #ffffff
--text-secondary: #a0a0b0
--success: #10b981
--warning: #f59e0b
--error: #ef4444
```

### Fonts
- **Headers**: Urbanist
- **Body**: Inter
- **Stats/Code**: Berkeley Mono
