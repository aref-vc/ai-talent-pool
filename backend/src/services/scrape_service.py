from datetime import datetime
from pathlib import Path
import json

from ..config import settings
from ..scrapers.registry import ScraperRegistry
from ..parsers.normalizer import JobNormalizer
from .storage import StorageService


class ScrapeService:
    def __init__(self):
        self.registry = ScraperRegistry()
        self.normalizer = JobNormalizer()
        self.storage = StorageService()
        self.status_file = settings.data_dir / "scrape_status.json"

    def _update_status(self, company: str, status: str) -> None:
        statuses = {}
        if self.status_file.exists():
            with open(self.status_file) as f:
                statuses = json.load(f)

        statuses[company] = {"status": status, "timestamp": datetime.now().isoformat()}
        settings.data_dir.mkdir(parents=True, exist_ok=True)
        with open(self.status_file, "w") as f:
            json.dump(statuses, f, indent=2)

    async def run_company(self, company: str) -> None:
        self._update_status(company, "running")
        try:
            scraper = self.registry.get_scraper(company)
            jobs = await scraper.scrape()

            # Save raw jobs
            raw_path = settings.jobs_dir / f"{company}.json"
            self.storage.save_json(raw_path, jobs)

            # Normalize and save
            normalized = [self.normalizer.normalize(job) for job in jobs]
            norm_path = settings.normalized_dir / f"{company}.json"
            self.storage.save_json(norm_path, normalized)

            self._update_status(company, "completed")
            self._aggregate_data()
        except Exception as e:
            self._update_status(company, f"failed: {str(e)}")

    async def run_all(self) -> None:
        for company in self.registry.list_companies():
            await self.run_company(company)

    def _aggregate_data(self) -> None:
        all_jobs = []
        company_stats = []

        for company_file in settings.normalized_dir.glob("*.json"):
            company_id = company_file.stem
            with open(company_file) as f:
                jobs = json.load(f)
                all_jobs.extend(jobs)

                skill_counts = {}
                for job in jobs:
                    for skill in job.get("skills", []):
                        skill_counts[skill] = skill_counts.get(skill, 0) + 1

                top_skills = sorted(skill_counts.items(), key=lambda x: x[1], reverse=True)[:5]
                company_stats.append({
                    "id": company_id,
                    "job_count": len(jobs),
                    "top_skills": [s[0] for s in top_skills],
                })

        self.storage.save_json(settings.aggregated_dir / "all_jobs.json", all_jobs)
        self.storage.save_json(settings.aggregated_dir / "company_stats.json", company_stats)

    def get_status(self) -> dict:
        if not self.status_file.exists():
            return {}
        with open(self.status_file) as f:
            return json.load(f)
