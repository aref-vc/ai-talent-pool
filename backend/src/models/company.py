from dataclasses import dataclass, field


@dataclass
class Company:
    id: str
    name: str
    platform: str
    url: str
    job_count: int = 0
    top_skills: list[str] = field(default_factory=list)
