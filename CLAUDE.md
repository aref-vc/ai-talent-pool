# AI Talent Pool Analysis

A dashboard that scrapes AI company job boards, extracts skills and tools from job descriptions, and visualizes talent demand patterns across the industry.

## Project Overview

| Attribute | Value |
|-----------|-------|
| Purpose | Analyze AI industry hiring trends by scraping job boards and extracting skill/tool requirements |
| Frontend | React 18 + TypeScript + Vite |
| Backend | FastAPI + Python 3.10+ |
| Frontend Port | 3012 |
| Backend Port | 8012 |
| Design System | Electric Dark |
| Fonts | Urbanist (headers), Berkeley Mono (figures/stats) |

---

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

### Run Scraper
```bash
curl -X POST http://localhost:8012/api/scraper/run
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                           FRONTEND (React)                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │ Overview │  │Companies │  │  Skills  │  │  Tools   │            │
│  │   Page   │  │   Page   │  │   Page   │  │   Page   │            │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘            │
│       │             │             │             │                   │
│       └─────────────┴─────────────┴─────────────┘                   │
│                           │                                         │
│                    ┌──────┴──────┐                                  │
│                    │  API Client │                                  │
│                    └──────┬──────┘                                  │
└───────────────────────────┼─────────────────────────────────────────┘
                            │ HTTP
┌───────────────────────────┼─────────────────────────────────────────┐
│                    BACKEND (FastAPI)                                │
│                    ┌──────┴──────┐                                  │
│                    │   Routers   │                                  │
│                    └──────┬──────┘                                  │
│                           │                                         │
│  ┌────────────────────────┴─────────────────────────┐              │
│  │                                                   │              │
│  ▼                                                   ▼              │
│  ┌─────────────────┐                    ┌───────────────────┐      │
│  │ AnalysisService │                    │  ScraperService   │      │
│  │  - get_overview │                    │  - run_all        │      │
│  │  - get_skills   │                    │  - run_company    │      │
│  │  - get_tools    │                    └─────────┬─────────┘      │
│  └────────┬────────┘                              │                │
│           │                                       ▼                │
│           │                         ┌─────────────────────────┐    │
│           │                         │       Scrapers          │    │
│           │                         │  ┌───────────────────┐  │    │
│           │                         │  │ Greenhouse (HTTP) │  │    │
│           │                         │  │ Ashby (HTTP)      │  │    │
│           │                         │  │ Cursor (HTTP)     │  │    │
│           │                         │  │ OpenAI (Playwright)│  │   │
│           │                         │  │ ElevenLabs (Playw.)│  │   │
│           │                         │  └───────────────────┘  │    │
│           │                         └─────────────┬───────────┘    │
│           │                                       │                │
│           ▼                                       ▼                │
│  ┌─────────────────┐                    ┌─────────────────┐        │
│  │  TextAnalyzer   │                    │ StorageService  │        │
│  │  - extract      │◄───────────────────│  - JSON files   │        │
│  │  - clean        │                    │  - per company  │        │
│  └─────────────────┘                    └─────────────────┘        │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Target Companies & Scrapers

| Company | Platform | Scraper Type | URL |
|---------|----------|--------------|-----|
| Google DeepMind | Greenhouse | HTTP + JSON | job-boards.greenhouse.io/deepmind |
| Anthropic | Greenhouse | HTTP + JSON | job-boards.greenhouse.io/anthropic |
| X-AI | Greenhouse | HTTP + JSON | job-boards.greenhouse.io/xai |
| Synthesia | Ashby | HTTP + JSON | jobs.ashbyhq.com/synthesia/ |
| Lovable | Ashby | HTTP + JSON | jobs.ashbyhq.com/lovable |
| Cursor | Custom | HTTP + BeautifulSoup | cursor.com/careers |
| OpenAI | Custom | Playwright | openai.com/careers/search/ |
| ElevenLabs | Custom | Playwright | elevenlabs.io/careers |

---

## API Documentation

### Health & Status

| Endpoint | Method | Description | Response |
|----------|--------|-------------|----------|
| `/api/health` | GET | Health check | `{"status": "healthy"}` |
| `/api/scraper/status` | GET | Last scrape timestamps | Per-company timestamps |

### Jobs

| Endpoint | Method | Query Params | Description |
|----------|--------|--------------|-------------|
| `/api/jobs` | GET | `company`, `department`, `skill`, `remote` | List jobs with filters |
| `/api/jobs/{id}` | GET | - | Single job with full description |

### Companies

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/companies` | GET | All companies with job counts |
| `/api/companies/{id}` | GET | Company detail + top skills |

### Skills & Tools

| Endpoint | Method | Query Params | Description |
|----------|--------|--------------|-------------|
| `/api/skills` | GET | - | All extracted skills |
| `/api/skills/ranking` | GET | - | Skills sorted by job count |
| `/api/analytics/skills` | GET | `min_count`, `limit` | Skills with filtering |
| `/api/analytics/tools` | GET | `min_count`, `limit` | Tools with filtering |
| `/api/analytics/tools-by-category` | GET | - | Tools grouped by category |
| `/api/analytics/tools-by-company` | GET | - | Tool usage per company |
| `/api/analytics/tool-company-matrix` | GET | `category` | Company x Tool matrix |

### Analytics

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/analytics/overview` | GET | Dashboard stats (jobs, companies, skills, remote %) |
| `/api/analytics/by-company` | GET | Job breakdown per company |
| `/api/analytics/by-department` | GET | Job breakdown per department |
| `/api/analytics/company-departments` | GET | Department distribution per company (for stacked bars) |
| `/api/analytics/skill-matrix` | GET | Company x Skill heatmap data |
| `/api/analytics/refresh` | POST | Refresh analytics cache |

### Scraper Control

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/scraper/run` | POST | Scrape all companies |
| `/api/scraper/run/{company}` | POST | Scrape single company |

---

## Data Storage

```
backend/data/
├── jobs/
│   ├── anthropic.json      # Raw scraped jobs
│   ├── cursor.json
│   ├── deepmind.json
│   ├── elevenlabs.json
│   ├── lovable.json
│   ├── openai.json
│   ├── synthesia.json
│   └── xai.json
├── normalized/
│   └── [company].json      # Jobs with extracted skills
├── aggregated/
│   ├── all_jobs.json       # Combined view
│   └── skills_ranking.json # Computed rankings
└── taxonomy/
    └── skills.json         # Skill definitions (deprecated, now in code)
```

### Job Schema

```json
{
  "id": "unique-job-id",
  "company": "Anthropic",
  "title": "Senior Software Engineer",
  "department": "Engineering",
  "location": "San Francisco, CA",
  "url": "https://...",
  "description": "Full job description...",
  "is_remote": false,
  "skills": ["Python", "PyTorch", "Kubernetes"],
  "scraped_at": "2025-01-27T10:00:00Z"
}
```

---

## Taxonomy System

The system distinguishes between **Skills** (technical abilities) and **Tools** (SaaS products).

### Skill Categories

| Category | Examples |
|----------|----------|
| `languages` | Python, JavaScript, TypeScript, Go, Rust, C++ |
| `ml_frameworks` | PyTorch, TensorFlow, JAX, Hugging Face, LangChain |
| `infrastructure` | Kubernetes, Docker, Terraform, Linux |
| `databases` | PostgreSQL, MongoDB, Redis, Elasticsearch |
| `vector_databases` | Pinecone, Weaviate, Milvus, Qdrant |
| `web_frameworks` | React, Next.js, FastAPI, Django |
| `ai_concepts` | LLM, NLP, RAG, Fine-tuning, RLHF |
| `data_processing` | Apache Spark, Kafka, Airflow, Pandas |

### Tool Categories

| Category | Examples |
|----------|----------|
| `cloud_platforms` | AWS, GCP, Azure |
| `ai_services` | OpenAI API, Claude API, Gemini API |
| `crm_sales` | Salesforce, HubSpot, Gong, Outreach |
| `collaboration` | Slack, Notion, Zoom, Miro |
| `analytics_bi` | Amplitude, Mixpanel, Looker, Tableau |
| `devops_monitoring` | Datadog, New Relic, Grafana, Sentry |
| `erp_finance` | Stripe, NetSuite, Workday |
| `design` | Figma, Sketch, Adobe XD |

See `backend/src/parsers/taxonomy.py` for complete definitions.

---

## Data Cleaning Pipeline

The system applies multiple cleaning strategies to ensure accurate extraction:

### 1. URL Removal

```python
# Remove URLs (they contain tool names but aren't requirements)
cleaned = re.sub(r'https?://[^\s<>"]+', ' ', text)
cleaned = re.sub(r'href="[^"]*"', ' ', cleaned)
```

**Problem solved**: Asana URLs (form.asana.com) were being counted as Asana tool mentions.

### 2. Boilerplate Filtering

```python
BOILERPLATE_PATTERNS = [
    # Investor mentions (Synthesia mentions Stripe, Datadog, Miro as investors)
    r"(?:founders?|operators?|investors?|backed by|funded by).*?(?:stripe|datadog|miro|...)[\w\s,&]*?(?:\.|$)",

    # Company intro sections
    r"(?:synthesia|elevenlabs) is (?:the world's|a leading).*?(?:series [a-f]|funding).*?(?:\.|$)",

    # Funding announcements
    r"following our recent.*?funding.*?(?:valuation).*?(?:\.|$)",
]
```

**Problem solved**: Synthesia job descriptions mentioned investors (Stripe, Datadog, Miro) in boilerplate, causing 68 false positives each.

### 3. Word Boundary Matching

```python
# Use word boundaries to prevent partial matches
pattern = r'\b' + re.escape(alias) + r'\b'
_TOOL_PATTERNS[alias] = (re.compile(pattern, re.IGNORECASE), info)
```

**Problem solved**: "aws" was matching "laws" (as in "Scaling Laws").

### 4. Specific Alias Patterns

```python
# Generic patterns that cause false positives are replaced with specific ones
"Harness": ["harness ci", "harness cd", "harness.io"],  # Not "harness the power"
"Clari": ["clari.com", "clari crm"],                    # Not "clarity"
"Segment": ["segment.io", "twilio segment"],            # Not "market segment"
```

### 5. AI Service Specificity

```python
# Only match API/product references, not general mentions
"OpenAI API": ["openai api", "gpt-4o", "gpt-4", "chatgpt api"],  # Not generic "GPT"
"Claude API": ["claude api", "claude 3", "claude-3"],            # Not Anthropic's own product
```

---

## Frontend Pages

| Page | Route | Components | Data Source |
|------|-------|------------|-------------|
| Overview | `/` | StatCards, BarChart (skills), BarChart (tools), DonutChart, StackedBarChart | `/api/analytics/overview`, `/api/analytics/skills`, `/api/analytics/tools` |
| Companies | `/companies` | Company cards, job counts | `/api/companies`, `/api/analytics/by-company` |
| Skills | `/skills` | BarChart, skill list | `/api/skills/ranking` |
| Tools | `/tools` | CategoryTabs, BarChart, company matrix | `/api/analytics/tools-by-category`, `/api/analytics/tool-company-matrix` |
| Jobs | `/jobs` | JobsTable with filters | `/api/jobs` |

---

## Design System (Electric Dark)

### Colors

```css
/* Backgrounds */
--bg-primary: #0a0a0f;
--bg-secondary: #12121a;
--bg-elevated: #1a1a24;

/* Accent Colors */
--lime: #BEFF00;      /* Primary brand */
--cyan: #00BAFE;      /* Links, active states */
--emerald: #00DE71;   /* Success, positive */
--amber: #FFC000;     /* Warning, caution */
--coral: #F04E50;     /* Error, negative */

/* Text */
--text-primary: #ffffff;
--text-secondary: #a0a0b0;
--text-tertiary: #606070;

/* Chart Colors (cycle) */
--chart-1: #00BAFE;   /* Cyan */
--chart-2: #BEFF00;   /* Lime */
--chart-3: #00DE71;   /* Emerald */
--chart-4: #FFC000;   /* Amber */
--chart-5: #F04E50;   /* Coral */
--chart-6: #A855F7;   /* Purple */
```

### Fonts

- **Headers**: Urbanist (Google Fonts)
- **Body**: Inter
- **Stats/Figures**: Berkeley Mono

---

## Project Structure

```
/Users/aref/Dev/AI Talent/
├── CLAUDE.md                 # This file
├── backend/
│   ├── requirements.txt
│   ├── data/                 # JSON storage
│   └── src/
│       ├── main.py           # FastAPI entry
│       ├── config.py         # Settings
│       ├── models/
│       │   ├── job.py        # Job dataclass
│       │   └── schemas.py    # Pydantic schemas
│       ├── scrapers/
│       │   ├── base.py       # Abstract scraper
│       │   ├── greenhouse.py # DeepMind, Anthropic, X-AI
│       │   ├── ashby.py      # Synthesia, Lovable
│       │   ├── cursor.py     # Cursor custom
│       │   └── playwright_scraper.py  # OpenAI, ElevenLabs
│       ├── parsers/
│       │   ├── taxonomy.py   # Skill/tool definitions
│       │   └── text_analyzer.py  # Extraction logic
│       ├── services/
│       │   ├── analysis_service.py  # Analytics
│       │   ├── scrape_service.py    # Orchestration
│       │   └── storage.py           # JSON I/O
│       └── api/
│           ├── jobs.py
│           ├── companies.py
│           ├── skills.py
│           ├── analytics.py
│           └── scraper.py
└── frontend/
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── index.css           # Theme variables
        ├── types/
        ├── services/
        │   └── api.ts          # API client
        ├── components/
        │   ├── common/         # Card, Badge, Spinner
        │   ├── layout/         # TabNav
        │   └── charts/         # D3 visualizations
        └── pages/
            ├── Dashboard.tsx
            ├── Companies.tsx
            ├── Skills.tsx
            ├── Tools.tsx
            └── Jobs.tsx
```

---

## Common Operations

### Refresh Data
```bash
# Scrape all companies
curl -X POST http://localhost:8012/api/scraper/run

# Scrape single company
curl -X POST http://localhost:8012/api/scraper/run/anthropic

# Refresh analytics cache
curl -X POST http://localhost:8012/api/analytics/refresh
```

### Check Data Quality
```bash
# View tool counts by company
curl http://localhost:8012/api/analytics/tools-by-company | python3 -m json.tool

# Check for false positives
curl http://localhost:8012/api/analytics/tools-by-category | python3 -c "
import sys, json
data = json.load(sys.stdin)
for cat in data:
    print(f\"{cat['category']}: {cat['total']} total\")
    for t in cat['tools'][:3]:
        print(f\"  {t['name']}: {t['count']}\")
"
```

### Process Management
```bash
# Kill backend
pkill -f "uvicorn src.main"

# Check port
lsof -i :8012

# View logs
tail -f /tmp/backend.log
```

---

## Troubleshooting

### False Positives in Tool Counts

1. **Check if it's a substring match**: Add word boundary patterns
2. **Check if it's in boilerplate**: Add to BOILERPLATE_PATTERNS
3. **Check if alias is too generic**: Use more specific aliases

### Jobs Missing Descriptions

Some scrapers (especially custom ones) may need updates when site structure changes. Check:
- `backend/src/scrapers/{company}.py`
- Network tab in browser to see actual API calls

### Cache Not Updating

```bash
# Force refresh
curl -X POST http://localhost:8012/api/analytics/refresh
curl -X POST http://localhost:8012/api/analytics/discovered-tools/refresh
```

---

## Dependencies

### Backend (requirements.txt)
```
fastapi==0.109.0
uvicorn==0.27.0
httpx==0.26.0
playwright==1.41.0
beautifulsoup4==4.12.3
pydantic==2.6.0
python-dotenv==1.0.0
```

### Frontend (package.json)
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.0",
    "d3": "^7.8.5"
  }
}
```
