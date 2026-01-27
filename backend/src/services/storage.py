import json
from pathlib import Path
from typing import Any
from fastapi import HTTPException

from ..config import settings


COMPANIES = {
    "deepmind": {"name": "Google DeepMind", "platform": "greenhouse", "url": "https://job-boards.greenhouse.io/deepmind"},
    "openai": {"name": "OpenAI", "platform": "custom", "url": "https://openai.com/careers/search/"},
    "anthropic": {"name": "Anthropic", "platform": "greenhouse", "url": "https://job-boards.greenhouse.io/anthropic"},
    "cursor": {"name": "Cursor", "platform": "custom", "url": "https://cursor.com/careers"},
    "xai": {"name": "X-AI", "platform": "greenhouse", "url": "https://job-boards.greenhouse.io/xai"},
    "synthesia": {"name": "Synthesia", "platform": "ashby", "url": "https://jobs.ashbyhq.com/synthesia/"},
    "elevenlabs": {"name": "ElevenLabs", "platform": "custom", "url": "https://elevenlabs.io/careers"},
    "lovable": {"name": "Lovable", "platform": "ashby", "url": "https://jobs.ashbyhq.com/lovable"},
}


class StorageService:
    def __init__(self):
        self.normalized_dir = settings.normalized_dir
        self.aggregated_dir = settings.aggregated_dir

    def _load_json(self, path: Path) -> Any:
        if not path.exists():
            return []
        with open(path) as f:
            return json.load(f)

    def save_json(self, path: Path, data: Any) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        with open(path, "w") as f:
            json.dump(data, f, indent=2, default=str)

    def get_all_jobs(self) -> list[dict]:
        all_jobs_path = self.aggregated_dir / "all_jobs.json"
        return self._load_json(all_jobs_path)

    def get_job(self, job_id: str) -> dict:
        jobs = self.get_all_jobs()
        for job in jobs:
            if job["id"] == job_id:
                return job
        raise HTTPException(status_code=404, detail="Job not found")

    def get_companies(self) -> list[dict]:
        stats_path = self.aggregated_dir / "company_stats.json"
        stats = self._load_json(stats_path)

        result = []
        for company_id, info in COMPANIES.items():
            company_stats = next((s for s in stats if s["id"] == company_id), {})
            result.append({
                "id": company_id,
                "name": info["name"],
                "platform": info["platform"],
                "url": info["url"],
                "job_count": company_stats.get("job_count", 0),
                "top_skills": company_stats.get("top_skills", []),
            })
        return result

    def get_company(self, company_id: str) -> dict:
        if company_id not in COMPANIES:
            raise HTTPException(status_code=404, detail="Company not found")
        companies = self.get_companies()
        return next(c for c in companies if c["id"] == company_id)
