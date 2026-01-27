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
    Analyze all job descriptions to discover mentioned tools/technologies.
    This is data-driven extraction - finds what's actually mentioned in the text.
    """
    jobs = storage.get_all_jobs()

    # Collect all description text
    texts = []
    for job in jobs:
        text_parts = [
            job.get("title", ""),
            job.get("description", ""),
            job.get("department", ""),
        ]
        texts.append(" ".join(text_parts))

    # Analyze corpus
    tools = text_analyzer.analyze_corpus(texts, min_count=min_count)

    # Calculate percentage
    total_jobs = len(jobs) or 1
    for tool in tools:
        tool["percentage"] = round(tool["job_count"] / total_jobs * 100, 1)

    return tools[:limit]


@router.get("/discovered-tools/by-company")
async def get_discovered_tools_by_company(
    min_count: int = Query(default=2, description="Minimum mentions per company"),
):
    """
    Discover tools mentioned per company - shows what each company uses.
    """
    jobs = storage.get_all_jobs()

    # Group by company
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

    # Analyze each company
    results = {}
    for company, texts in company_texts.items():
        tools = text_analyzer.analyze_corpus(texts, min_count=min_count)
        results[company] = [
            {"name": t["name"], "count": t["job_count"], "is_known": t["is_known"]}
            for t in tools[:30]  # Top 30 per company
        ]

    return results
