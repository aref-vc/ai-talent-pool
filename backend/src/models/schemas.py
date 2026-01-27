from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class JobResponse(BaseModel):
    id: str
    title: str
    company: str
    department: str
    location: str
    url: str
    is_remote: bool
    posted_at: Optional[datetime] = None
    skills: list[str] = []


class JobDetailResponse(JobResponse):
    description: str = ""
    requirements: list[str] = []


class CompanyResponse(BaseModel):
    id: str
    name: str
    platform: str
    url: str
    job_count: int
    top_skills: list[str] = []


class SkillResponse(BaseModel):
    id: str
    name: str
    category: str
    count: int
    percentage: float


class AnalyticsOverview(BaseModel):
    total_jobs: int
    total_companies: int
    total_skills: int
    remote_percentage: float


class CompanyAnalytics(BaseModel):
    company: str
    total_jobs: int
    research_jobs: int
    engineering_jobs: int
    remote_jobs: int
    senior_jobs: int


class DepartmentAnalytics(BaseModel):
    department: str
    count: int
    percentage: float


class SkillMatrixEntry(BaseModel):
    company: str
    skill: str
    count: int
