from abc import ABC, abstractmethod
from typing import Any
import httpx


class BaseScraper(ABC):
    def __init__(self, company_id: str, company_name: str, base_url: str):
        self.company_id = company_id
        self.company_name = company_name
        self.base_url = base_url
        self.client = httpx.AsyncClient(
            headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"},
            timeout=30.0,
            follow_redirects=True,
        )

    @abstractmethod
    async def scrape(self) -> list[dict[str, Any]]:
        """Scrape all jobs from the company job board."""
        pass

    async def close(self) -> None:
        await self.client.aclose()

    def _make_job(
        self,
        id: str,
        title: str,
        department: str,
        location: str,
        url: str,
        is_remote: bool = False,
        description: str = "",
    ) -> dict[str, Any]:
        return {
            "id": f"{self.company_id}-{id}",
            "title": title,
            "company": self.company_name,
            "department": department,
            "location": location,
            "url": url,
            "is_remote": is_remote or "remote" in location.lower(),
            "description": description,
        }
