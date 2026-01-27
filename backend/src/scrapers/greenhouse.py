from typing import Any
from .base import BaseScraper


class GreenhouseScraper(BaseScraper):
    """Scraper for Greenhouse job boards (DeepMind, Anthropic, X-AI)."""

    async def scrape(self) -> list[dict[str, Any]]:
        jobs = []

        # Greenhouse has a JSON API with ?content=true to get descriptions
        api_url = f"https://boards-api.greenhouse.io/v1/boards/{self.company_id}/jobs?content=true"
        api_response = await self.client.get(api_url)

        if api_response.status_code == 200:
            data = api_response.json()
            for job_data in data.get("jobs", []):
                job = self._parse_job(job_data)
                if job:
                    jobs.append(job)

        return jobs

    def _parse_job(self, data: dict) -> dict[str, Any] | None:
        try:
            location = data.get("location", {}).get("name", "Unknown")
            departments = data.get("departments", [])
            department = departments[0]["name"] if departments else "General"

            # Get the job content/description
            content = data.get("content", "")

            return self._make_job(
                id=str(data["id"]),
                title=data["title"],
                department=department,
                location=location,
                url=data["absolute_url"],
                is_remote="remote" in location.lower(),
                description=content,
            )
        except (KeyError, IndexError):
            return None
