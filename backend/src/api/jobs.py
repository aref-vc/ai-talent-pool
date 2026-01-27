from fastapi import APIRouter, Query
from typing import Optional

from ..models.schemas import JobResponse, JobDetailResponse
from ..services.storage import StorageService

router = APIRouter()
storage = StorageService()


@router.get("", response_model=list[JobResponse])
async def list_jobs(
    company: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
    skill: Optional[str] = Query(None),
    remote_only: bool = Query(False),
):
    jobs = storage.get_all_jobs()

    if company:
        jobs = [j for j in jobs if j["company"].lower() == company.lower()]
    if department:
        jobs = [j for j in jobs if department.lower() in j["department"].lower()]
    if skill:
        jobs = [j for j in jobs if skill.lower() in [s.lower() for s in j.get("skills", [])]]
    if remote_only:
        jobs = [j for j in jobs if j.get("is_remote", False)]

    return jobs


@router.get("/{job_id}", response_model=JobDetailResponse)
async def get_job(job_id: str):
    return storage.get_job(job_id)
