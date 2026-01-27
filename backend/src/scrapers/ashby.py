from typing import Any
from .base import BaseScraper


class AshbyScraper(BaseScraper):
    """Scraper for Ashby job boards (Synthesia, Lovable)."""

    async def scrape(self) -> list[dict[str, Any]]:
        jobs = []

        # Ashby has a JSON API
        api_url = f"https://api.ashbyhq.com/posting-api/job-board/{self.company_id}"
        response = await self.client.get(api_url)

        if response.status_code != 200:
            return jobs

        data = response.json()
        for job_data in data.get("jobs", []):
            job = self._parse_job(job_data)
            if job:
                jobs.append(job)

        return jobs

    def _parse_job(self, data: dict) -> dict[str, Any] | None:
        try:
            location = data.get("location", "Unknown")
            if isinstance(location, dict):
                location = location.get("name", "Unknown")

            department = data.get("department", "General")
            if isinstance(department, dict):
                department = department.get("name", "General")

            # Ashby includes description in descriptionHtml or descriptionPlain
            description = data.get("descriptionHtml", "") or data.get("descriptionPlain", "")

            return self._make_job(
                id=data["id"],
                title=data["title"],
                department=department,
                location=location,
                url=f"{self.base_url}/{data['id']}",
                is_remote=data.get("isRemote", False) or "remote" in str(location).lower(),
                description=description,
            )
        except KeyError:
            return None
