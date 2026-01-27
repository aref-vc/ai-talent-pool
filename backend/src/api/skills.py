from fastapi import APIRouter

from ..models.schemas import SkillResponse
from ..services.analysis_service import AnalysisService

router = APIRouter()
analysis = AnalysisService()


@router.get("", response_model=list[SkillResponse])
async def list_skills():
    return analysis.get_all_skills()


@router.get("/ranking", response_model=list[SkillResponse])
async def get_skills_ranking():
    return analysis.get_skills_ranking()
