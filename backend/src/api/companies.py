from fastapi import APIRouter

from ..models.schemas import CompanyResponse
from ..services.storage import StorageService

router = APIRouter()
storage = StorageService()


@router.get("", response_model=list[CompanyResponse])
async def list_companies():
    return storage.get_companies()


@router.get("/{company_id}", response_model=CompanyResponse)
async def get_company(company_id: str):
    return storage.get_company(company_id)
