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

# Cache file paths
CACHE_DIR = os.path.join(os.path.dirname(__file__), "../../data/aggregated")
SKILLS_CACHE_FILE = os.path.join(CACHE_DIR, "discovered_skills.json")
TOOLS_CACHE_FILE = os.path.join(CACHE_DIR, "discovered_tools.json")


def _load_cache(filepath):
    """Load cached data if available."""
    if os.path.exists(filepath):
        with open(filepath, "r") as f:
            return json.load(f)
    return None


def _save_cache(filepath, data):
    """Save data to cache."""
    os.makedirs(CACHE_DIR, exist_ok=True)
    with open(filepath, "w") as f:
        json.dump(data, f, indent=2)


def _get_job_texts():
    """Get all job texts for analysis."""
    jobs = storage.get_all_jobs()
    texts = []
    for job in jobs:
        text_parts = [
            job.get("title", ""),
            job.get("description", ""),
            job.get("department", ""),
        ]
        texts.append(" ".join(text_parts))
    return texts, len(jobs)


def _compute_and_cache():
    """Compute skills and tools from job descriptions and cache results."""
    texts, total_jobs = _get_job_texts()

    # Get all items with min_count=1
    all_items = text_analyzer.analyze_corpus(texts, min_count=1, item_type="all")

    # Separate skills and tools
    skills = [item for item in all_items if item["type"] == "skill"]
    tools = [item for item in all_items if item["type"] == "tool"]

    _save_cache(SKILLS_CACHE_FILE, skills)
    _save_cache(TOOLS_CACHE_FILE, tools)

    return skills, tools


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


@router.get("/company-departments")
async def get_company_departments():
    """Get department breakdown per company for stacked bar chart."""
    return analysis.get_company_departments()


@router.get("/tools-by-category")
async def get_tools_by_category():
    """Get tools organized by category."""
    return analysis.get_tools_by_category()


@router.get("/tools-by-company")
async def get_tools_by_company():
    """Get tool usage breakdown per company."""
    return analysis.get_tools_by_company()


@router.get("/tool-company-matrix")
async def get_tool_company_matrix(category: str = None):
    """Get tool usage matrix across companies."""
    return analysis.get_tool_company_matrix(category)


@router.get("/skills")
async def get_skills(
    min_count: int = Query(default=3, description="Minimum job count to include"),
    limit: int = Query(default=50, description="Max items to return"),
):
    """
    Get technical skills (languages, frameworks, concepts) from job descriptions.
    """
    cached = _load_cache(SKILLS_CACHE_FILE)

    if cached is None:
        skills, _ = _compute_and_cache()
        cached = skills

    filtered = [s for s in cached if s["job_count"] >= min_count]
    return filtered[:limit]


@router.get("/tools")
async def get_tools(
    min_count: int = Query(default=3, description="Minimum job count to include"),
    limit: int = Query(default=50, description="Max items to return"),
):
    """
    Get SaaS tools (subscriptions, services) from job descriptions.
    """
    cached = _load_cache(TOOLS_CACHE_FILE)

    if cached is None:
        _, tools = _compute_and_cache()
        cached = tools

    filtered = [t for t in cached if t["job_count"] >= min_count]
    return filtered[:limit]


@router.get("/discovered-tools")
async def get_discovered_tools(
    min_count: int = Query(default=3, description="Minimum mentions to include"),
    limit: int = Query(default=100, description="Max tools to return"),
):
    """
    Legacy endpoint - returns both skills and tools combined.
    Use /skills and /tools for separated data.
    """
    skills = _load_cache(SKILLS_CACHE_FILE) or []
    tools = _load_cache(TOOLS_CACHE_FILE) or []

    if not skills and not tools:
        skills, tools = _compute_and_cache()

    combined = skills + tools
    combined.sort(key=lambda x: x["job_count"], reverse=True)
    filtered = [item for item in combined if item["job_count"] >= min_count]
    return filtered[:limit]


@router.post("/refresh")
async def refresh_cache():
    """Force refresh of skills and tools cache."""
    skills, tools = _compute_and_cache()
    return {
        "status": "ok",
        "skills_count": len(skills),
        "tools_count": len(tools),
    }


# Keep legacy endpoint for backwards compatibility
@router.post("/discovered-tools/refresh")
async def refresh_discovered_tools():
    """Legacy endpoint - use /refresh instead."""
    return await refresh_cache()
