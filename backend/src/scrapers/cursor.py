from typing import Any
from bs4 import BeautifulSoup
from .base import BaseScraper


class CursorScraper(BaseScraper):
    """Scraper for Cursor's custom job page."""

    async def scrape(self) -> list[dict[str, Any]]:
        jobs = []
        response = await self.client.get(self.base_url)

        if response.status_code != 200:
            return jobs

        soup = BeautifulSoup(response.text, "html.parser")

        # Look for job listings - Cursor uses a Next.js SSR page
        # Try to find job links or cards
        job_elements = soup.find_all("a", href=lambda x: x and "/careers/" in x)

        for idx, elem in enumerate(job_elements):
            job = self._parse_job_element(elem, idx)
            if job:
                jobs.append(job)

        return jobs

    def _parse_job_element(self, elem, idx: int) -> dict[str, Any] | None:
        try:
            title = elem.get_text(strip=True)
            if not title or len(title) < 3:
                return None

            href = elem.get("href", "")
            url = f"https://cursor.com{href}" if href.startswith("/") else href

            # Try to extract location from nearby elements
            parent = elem.parent
            location = "San Francisco, CA"  # Default for Cursor
            department = "Engineering"

            if parent:
                text = parent.get_text()
                if "remote" in text.lower():
                    location = "Remote"

            return self._make_job(
                id=str(idx),
                title=title,
                department=department,
                location=location,
                url=url,
            )
        except Exception:
            return None
