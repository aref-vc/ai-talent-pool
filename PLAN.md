# AI Talent Pool Analysis - Implementation Plan

## Project Overview

| Attribute | Value |
|-----------|-------|
| Project | AI Talent Pool Analysis |
| Purpose | Scrape AI company job boards, extract skills/tools, visualize talent demand |
| Frontend | React 18 + TypeScript + Vite |
| Backend | FastAPI + Python 3.10+ |
| Frontend Port | 3012 |
| Backend Port | 8012 |
| Design System | Electric Dark |
| Fonts | Urbanist (headers), Berkeley Mono (figures/stats) |

---

## Target Companies & Platforms

| Company | Platform | URL | Scraper Type |
|---------|----------|-----|--------------|
| Google DeepMind | Greenhouse | `job-boards.greenhouse.io/deepmind` | HTTP + JSON parse |
| OpenAI | Custom | `openai.com/careers/search/` | Playwright |
| Anthropic | Greenhouse | `job-boards.greenhouse.io/anthropic` | HTTP + JSON parse |
| Cursor | Custom (Next.js) | `cursor.com/careers` | HTTP + SSR parse |
| X-AI | Greenhouse | `job-boards.greenhouse.io/xai` | HTTP + JSON parse |
| Synthesia | Ashby | `jobs.ashbyhq.com/synthesia/` | HTTP + JSON parse |
| ElevenLabs | Custom | `elevenlabs.io/careers` | Playwright |
| Lovable | Ashby | `jobs.ashbyhq.com/lovable` | HTTP + JSON parse |

---

## Data Storage Strategy

**Per-Company JSON Files** (as requested):
```
backend/data/
├── jobs/
│   ├── deepmind.json        # Raw scraped jobs
│   ├── openai.json
│   ├── anthropic.json
│   ├── cursor.json
│   ├── xai.json
│   ├── synthesia.json
│   ├── elevenlabs.json
│   └── lovable.json
├── normalized/
│   ├── deepmind.json        # Processed with extracted skills
│   ├── openai.json
│   ├── anthropic.json
│   ├── cursor.json
│   ├── xai.json
│   ├── synthesia.json
│   ├── elevenlabs.json
│   └── lovable.json
├── aggregated/
│   ├── all_jobs.json        # Combined view
│   ├── skills_ranking.json  # Tool/skill rankings
│   └── company_stats.json   # Company-level analytics
└── taxonomy/
    └── skills.json          # Skill definitions & categories
```

---

## Project Structure

```
/Users/aref/Dev/AI Talent/
├── CLAUDE.md
├── README.md
├── .gitignore
│
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   ├── data/                    # JSON storage (see above)
│   └── src/
│       ├── __init__.py
│       ├── main.py              # FastAPI entry (~40 lines)
│       ├── config.py            # Settings (~30 lines)
│       │
│       ├── models/
│       │   ├── __init__.py
│       │   ├── job.py           # Job dataclass (~25 lines)
│       │   ├── company.py       # Company dataclass (~15 lines)
│       │   └── schemas.py       # Pydantic API schemas (~50 lines)
│       │
│       ├── scrapers/
│       │   ├── __init__.py
│       │   ├── base.py          # Abstract base (~40 lines)
│       │   ├── greenhouse.py    # DeepMind, Anthropic, X-AI (~60 lines)
│       │   ├── ashby.py         # Synthesia, Lovable (~50 lines)
│       │   ├── cursor.py        # Cursor custom (~50 lines)
│       │   ├── playwright_scraper.py  # OpenAI, ElevenLabs (~70 lines)
│       │   └── registry.py      # Orchestration (~40 lines)
│       │
│       ├── parsers/
│       │   ├── __init__.py
│       │   ├── skill_extractor.py   # Core skill parsing (~80 lines)
│       │   ├── normalizer.py        # Job normalization (~60 lines)
│       │   └── taxonomy.py          # Skill definitions (~100 lines)
│       │
│       ├── services/
│       │   ├── __init__.py
│       │   ├── scrape_service.py    # Run scrapers (~50 lines)
│       │   ├── analysis_service.py  # Compute analytics (~70 lines)
│       │   └── storage.py           # JSON file I/O (~40 lines)
│       │
│       └── api/
│           ├── __init__.py
│           ├── jobs.py              # /api/jobs routes (~40 lines)
│           ├── companies.py         # /api/companies routes (~30 lines)
│           ├── skills.py            # /api/skills routes (~40 lines)
│           ├── analytics.py         # /api/analytics routes (~50 lines)
│           └── scraper.py           # /api/scraper routes (~30 lines)
│
└── frontend/
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx                  # Router setup (~30 lines)
        ├── index.css                # Theme variables (~50 lines)
        │
        ├── types/
        │   ├── index.ts
        │   ├── job.ts               # (~20 lines)
        │   ├── company.ts           # (~15 lines)
        │   └── analytics.ts         # (~25 lines)
        │
        ├── services/
        │   └── api.ts               # API client (~60 lines)
        │
        ├── hooks/
        │   ├── useApi.ts            # Data fetching (~30 lines)
        │   └── useFilters.ts        # Filter state (~25 lines)
        │
        ├── context/
        │   └── FilterContext.tsx    # Global filters (~40 lines)
        │
        ├── components/
        │   ├── common/
        │   │   ├── Card.tsx         # (~15 lines)
        │   │   ├── StatCard.tsx     # (~25 lines)
        │   │   ├── Badge.tsx        # (~15 lines)
        │   │   └── Spinner.tsx      # (~10 lines)
        │   │
        │   ├── layout/
        │   │   ├── AppLayout.tsx    # (~30 lines)
        │   │   ├── Sidebar.tsx      # (~40 lines)
        │   │   └── Header.tsx       # (~20 lines)
        │   │
        │   ├── filters/
        │   │   ├── FilterBar.tsx    # (~35 lines)
        │   │   └── FilterDropdown.tsx # (~25 lines)
        │   │
        │   ├── charts/
        │   │   ├── BarChart.tsx     # Horizontal bars (~60 lines)
        │   │   ├── DonutChart.tsx   # Distribution (~50 lines)
        │   │   ├── RadarChart.tsx   # Company comparison (~70 lines)
        │   │   ├── TreemapChart.tsx # Skill hierarchy (~65 lines)
        │   │   ├── HeatmapChart.tsx # Company x Skill (~70 lines)
        │   │   └── ChartTooltip.tsx # (~20 lines)
        │   │
        │   └── tables/
        │       ├── JobsTable.tsx    # (~50 lines)
        │       └── SkillsTable.tsx  # (~45 lines)
        │
        └── pages/
            ├── Dashboard.tsx        # Overview (~80 lines)
            ├── Companies.tsx        # Company comparison (~60 lines)
            ├── Skills.tsx           # Skills analysis (~70 lines)
            ├── Jobs.tsx             # Job listings (~60 lines)
            └── JobDetail.tsx        # Single job (~50 lines)
```

---

## Dashboard Blueprint

### Layout Design
```
┌──────────────────────────────────────────────────────────────────────┐
│  SIDEBAR │  AI TALENT POOL ANALYSIS                    Last: Jan 27  │
│          │───────────────────────────────────────────────────────────│
│  [Dashboard] │                                                       │
│  [Companies] │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐     │
│  [Skills]    │  │   847   │ │    8    │ │   156   │ │   67%   │     │
│  [Jobs]      │  │  Jobs   │ │Companies│ │ Skills  │ │ Remote  │     │
│              │  └─────────┘ └─────────┘ └─────────┘ └─────────┘     │
│              │                                                       │
│              │  ┌────────────────────────┐ ┌────────────────────┐   │
│              │  │ TOP 15 SKILLS          │ │ COMPANY COMPARISON │   │
│              │  │ ████████████ Python 80%│ │    [Radar Chart]   │   │
│              │  │ ███████ PyTorch 49%    │ │                    │   │
│              │  │ ██████ K8s 42%         │ │  Research / Eng /  │   │
│              │  │ █████ AWS 38%          │ │  Remote / Senior   │   │
│              │  └────────────────────────┘ └────────────────────┘   │
│              │                                                       │
│              │  ┌────────────────────────┐ ┌────────────────────┐   │
│              │  │ BY DEPARTMENT          │ │ SKILL CATEGORIES   │   │
│              │  │    [Donut Chart]       │ │    [Treemap]       │   │
│              │  │ Eng 54% | Research 22% │ │ Lang | ML | Cloud  │   │
│              │  └────────────────────────┘ └────────────────────┘   │
└──────────────────────────────────────────────────────────────────────┘
```

### Chart Specifications

| Chart | Type | Insight | Data |
|-------|------|---------|------|
| Top Skills Bar | Horizontal Bar | Most demanded skills ranked | `/api/skills/ranking` |
| Company Radar | Radar (5-axis) | Compare: Research/Eng/Remote/Senior/Total | `/api/analytics/by-company` |
| Department Donut | Donut | Role distribution | `/api/analytics/by-department` |
| Skills Treemap | Treemap | Category hierarchy visualization | `/api/skills` |
| Company-Skill Heatmap | Heatmap | Which companies need which skills | `/api/analytics/skill-matrix` |

---

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/jobs` | GET | List jobs (filterable by company, dept, skill) |
| `/api/jobs/{id}` | GET | Single job with full details |
| `/api/companies` | GET | All 8 companies with stats |
| `/api/companies/{id}` | GET | Company detail + top skills |
| `/api/skills` | GET | All skills with counts |
| `/api/skills/ranking` | GET | Skills sorted by frequency |
| `/api/analytics/overview` | GET | Dashboard summary stats |
| `/api/analytics/by-company` | GET | Jobs breakdown per company |
| `/api/analytics/by-department` | GET | Jobs breakdown per department |
| `/api/analytics/skill-matrix` | GET | Company x Skill heatmap data |
| `/api/scraper/run` | POST | Trigger full scrape |
| `/api/scraper/run/{company}` | POST | Scrape single company |
| `/api/scraper/status` | GET | Last scrape timestamps |

---

## Skill Extraction Strategy

### Taxonomy Categories
1. **Languages**: Python, JavaScript, TypeScript, Go, Rust, C++, Java
2. **ML Frameworks**: PyTorch, TensorFlow, JAX, Keras, scikit-learn, Hugging Face
3. **Cloud/Infra**: AWS, GCP, Azure, Kubernetes, Docker, Terraform
4. **Databases**: PostgreSQL, MongoDB, Redis, Elasticsearch, Snowflake
5. **Tools**: Git, GitHub, Jira, Slack, Notion, Salesforce, Linear
6. **AI Concepts**: LLM, NLP, Computer Vision, RL, RAG, Fine-tuning, RLHF

### Extraction Method
- Pattern matching with word boundaries
- Alias handling (e.g., "k8s" → "Kubernetes")
- Case-insensitive matching
- Store both skill ID and original text found

---

## Git Workflow

### Commit Protocol
```
feat(scraper): add Greenhouse base scraper
feat(scraper): implement Anthropic scraper
feat(parser): add skill taxonomy definitions
feat(parser): implement skill extraction
feat(api): add jobs endpoints
feat(ui): create BarChart component
feat(page): build Dashboard with stats
fix(scraper): handle pagination edge case
chore: configure vite proxy
docs: add CLAUDE.md
```

### Commit Frequency
- One commit per component/module
- Never batch multiple features
- Commit after each working piece

### GitHub Setup
```bash
git init
git remote add origin git@github.com:USERNAME/ai-talent-pool.git
git add [files]
git commit -m "feat(setup): initialize project structure"
git push -u origin main
```

---

## Implementation Phases

### Phase 1: Project Setup
- [ ] Create directory structure
- [ ] Initialize FastAPI backend with health endpoint
- [ ] Initialize Vite + React frontend
- [ ] Configure CORS and proxy
- [ ] Create CLAUDE.md
- [ ] Git init + first commit

### Phase 2: Data Models & Storage
- [ ] Define job dataclass
- [ ] Define company dataclass
- [ ] Create storage service for JSON I/O
- [ ] Create skill taxonomy JSON

### Phase 3: Scrapers
- [ ] Base scraper abstract class
- [ ] Greenhouse scraper (3 companies)
- [ ] Ashby scraper (2 companies)
- [ ] Cursor custom scraper
- [ ] Playwright scraper for OpenAI
- [ ] Playwright scraper for ElevenLabs
- [ ] Registry + orchestration

### Phase 4: Parsers
- [ ] Job normalizer
- [ ] Skill extractor
- [ ] Run initial scrape + process

### Phase 5: API Layer
- [ ] Jobs routes
- [ ] Companies routes
- [ ] Skills routes
- [ ] Analytics routes
- [ ] Scraper control routes

### Phase 6: Frontend Foundation
- [ ] Theme CSS variables
- [ ] Layout components
- [ ] Common components
- [ ] API service
- [ ] Types

### Phase 7: Dashboard
- [ ] StatCard components
- [ ] BarChart for skills
- [ ] DonutChart for departments
- [ ] RadarChart for companies
- [ ] Dashboard page assembly

### Phase 8: Additional Pages
- [ ] Companies page + Heatmap
- [ ] Skills page + Treemap
- [ ] Jobs page + Table
- [ ] Job detail page

### Phase 9: Polish
- [ ] Loading states
- [ ] Error handling
- [ ] Responsive tweaks
- [ ] Final documentation

---

## Verification Plan

### Backend Testing
```bash
# Start backend
cd backend && source venv/bin/activate
uvicorn src.main:app --reload --port 8012

# Test endpoints
curl http://localhost:8012/api/health
curl http://localhost:8012/api/companies
curl http://localhost:8012/api/skills/ranking
```

### Frontend Testing
```bash
# Start frontend
cd frontend && npm run dev

# Open http://localhost:3012
# Verify: Dashboard loads, charts render, filters work
```

### Scraper Testing
```bash
# Run single company scrape
curl -X POST http://localhost:8012/api/scraper/run/anthropic

# Check output file
cat backend/data/jobs/anthropic.json | head -50
```

---

## Dependencies

### Backend (`requirements.txt`)
```
fastapi==0.109.0
uvicorn==0.27.0
httpx==0.26.0
playwright==1.41.0
beautifulsoup4==4.12.3
pydantic==2.6.0
python-dotenv==1.0.0
```

### Frontend (`package.json`)
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.0",
    "d3": "^7.8.5"
  },
  "devDependencies": {
    "@types/d3": "^7.4.3",
    "@types/react": "^18.2.55",
    "@vitejs/plugin-react": "^4.2.1",
    "typescript": "^5.3.3",
    "vite": "^5.1.0"
  }
}
```
