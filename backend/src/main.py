from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api import jobs, companies, skills, analytics, scraper

app = FastAPI(
    title="AI Talent Pool Analysis",
    description="Scrape AI company job boards, extract skills/tools, visualize talent demand",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3012"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(jobs.router, prefix="/api/jobs", tags=["jobs"])
app.include_router(companies.router, prefix="/api/companies", tags=["companies"])
app.include_router(skills.router, prefix="/api/skills", tags=["skills"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["analytics"])
app.include_router(scraper.router, prefix="/api/scraper", tags=["scraper"])


@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "service": "ai-talent-pool"}
