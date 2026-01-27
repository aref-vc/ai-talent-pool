from fastapi import APIRouter

from ..models.schemas import (
    AnalyticsOverview,
    CompanyAnalytics,
    DepartmentAnalytics,
    SkillMatrixEntry,
)
from ..services.analysis_service import AnalysisService

router = APIRouter()
analysis = AnalysisService()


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
