import json
import os
from fastapi import APIRouter, Query

from ..models.schemas import (
    AnalyticsOverview,
    CompanyAnalytics,
    DepartmentAnalytics,
    SkillMatrixEntry,
)
from ..services.analysis_service import AnalysisService
from ..services.storage import StorageService
from ..parsers.text_analyzer import TextAnalyzer

router = APIRouter()
analysis = AnalysisService()
storage = StorageService()
text_analyzer = TextAnalyzer()

# Cache file path
CACHE_DIR = os.path.join(os.path.dirname(__file__), "../../data/aggregated")
TOOLS_CACHE_FILE = os.path.join(CACHE_DIR, "discovered_tools.json")


def _load_tools_cache():
    """Load cached discovered tools if available."""
    if os.path.exists(TOOLS_CACHE_FILE):
        with open(TOOLS_CACHE_FILE, "r") as f:
            return json.load(f)
    return None


def _save_tools_cache(data):
    """Save discovered tools to cache."""
    os.makedirs(CACHE_DIR, exist_ok=True)
    with open(TOOLS_CACHE_FILE, "w") as f:
        json.dump(data, f, indent=2)


def _compute_discovered_tools(min_count: int = 1):
    """Compute discovered tools from all job descriptions."""
    jobs = storage.get_all_jobs()

    texts = []
    for job in jobs:
        text_parts = [
            job.get("title", ""),
            job.get("description", ""),
            job.get("department", ""),
        ]
        texts.append(" ".join(text_parts))

    tools = text_analyzer.analyze_corpus(texts, min_count=min_count)

    total_jobs = len(jobs) or 1
    for tool in tools:
        tool["percentage"] = round(tool["job_count"] / total_jobs * 100, 1)

    return tools


@router.get("/overview", response_model=AnalyticsOverview)
async def get_overview():
    return analysis.get_overview()


@router.get("/by-company", response_model=list[CompanyAnalytics])
async def get_by_company():
    return analysis.get_by_company()


@router.get("/by-department", response_model=list[DepartmentAnalytics])
async def get_by_department():
    return analysis.get_by_department()


@router.get("/skill-matrix", response_model=list[SkillMatrixEntry])
async def get_skill_matrix():
    return analysis.get_skill_matrix()


@router.get("/discovered-tools")
async def get_discovered_tools(
    min_count: int = Query(default=3, description="Minimum mentions to include"),
    limit: int = Query(default=100, description="Max tools to return"),
):
    """
    Get discovered tools/technologies from job descriptions.
    Results are cached for fast retrieval.
    """
    cached = _load_tools_cache()

    if cached is None:
        # Compute and cache with min_count=1 to get all tools
        cached = _compute_discovered_tools(min_count=1)
        _save_tools_cache(cached)

    # Filter by min_count and limit
    filtered = [t for t in cached if t["job_count"] >= min_count]
    return filtered[:limit]


@router.get("/discovered-tools/by-company")
async def get_discovered_tools_by_company(
    min_count: int = Query(default=2, description="Minimum mentions per company"),
):
    """
    Discover tools mentioned per company - shows what each company uses.
    """
    jobs = storage.get_all_jobs()

    company_texts: dict[str, list[str]] = {}
    for job in jobs:
        company = job.get("company", "Unknown")
        if company not in company_texts:
            company_texts[company] = []

        text_parts = [
            job.get("title", ""),
            job.get("description", ""),
        ]
        company_texts[company].append(" ".join(text_parts))

    results = {}
    for company, texts in company_texts.items():
        tools = text_analyzer.analyze_corpus(texts, min_count=min_count)
        results[company] = [
            {"name": t["name"], "count": t["job_count"], "is_known": t["is_known"]}
            for t in tools[:30]
        ]

    return results


@router.post("/discovered-tools/refresh")
async def refresh_discovered_tools():
    """Force refresh of discovered tools cache."""
    tools = _compute_discovered_tools(min_count=1)
    _save_tools_cache(tools)
    return {"status": "ok", "tools_count": len(tools)}
