from dataclasses import dataclass, field
from typing import Optional
from datetime import datetime


@dataclass
class Job:
    id: str
    title: str
    company: str
    department: str
    location: str
    url: str
    is_remote: bool = False
    posted_at: Optional[datetime] = None
    skills: list[str] = field(default_factory=list)


@dataclass
class JobDetail(Job):
    description: str = ""
    requirements: list[str] = field(default_factory=list)
    raw_text: str = ""
