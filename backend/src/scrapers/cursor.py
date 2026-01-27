import asyncio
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

        # Find job links - they're in format /careers/job-slug
        job_links = []
        for a in soup.find_all("a", href=True):
            href = a.get("href", "")
            # Match /careers/specific-job but not /careers alone
            if href.startswith("/careers/") and href != "/careers/":
                job_links.append(href)

        # Deduplicate
        job_links = list(set(job_links))

        # Fetch each job page to get description
        for idx, href in enumerate(job_links):
            job = await self._fetch_job_detail(href, idx)
            if job:
                jobs.append(job)
            # Small delay to be respectful
            await asyncio.sleep(0.2)

        return jobs

    async def _fetch_job_detail(self, href: str, idx: int) -> dict[str, Any] | None:
        """Fetch individual job page and extract details."""
        try:
            url = f"https://cursor.com{href}"
            response = await self.client.get(url)

            if response.status_code != 200:
                return None

            soup = BeautifulSoup(response.text, "html.parser")

            # Extract title from h1 or the URL slug
            title_elem = soup.find("h1")
            if title_elem:
                title = title_elem.get_text(strip=True)
            else:
                # Fallback: convert slug to title
                slug = href.split("/")[-1]
                title = slug.replace("-", " ").title()

            # Extract description from paragraphs
            paragraphs = soup.find_all("p")
            description_parts = []
            for p in paragraphs:
                text = p.get_text(strip=True)
                if text and len(text) > 20:  # Skip empty/short paragraphs
                    description_parts.append(text)

            description = "\n\n".join(description_parts)

            # Determine department from title or content
            title_lower = title.lower()
            if any(x in title_lower for x in ["engineer", "developer", "backend", "frontend", "fullstack"]):
                department = "Engineering"
            elif any(x in title_lower for x in ["sales", "account", "revenue", "gtm"]):
                department = "Sales"
            elif any(x in title_lower for x in ["design", "brand", "creative"]):
                department = "Design"
            elif any(x in title_lower for x in ["research", "scientist"]):
                department = "Research"
            elif any(x in title_lower for x in ["product", "pm"]):
                department = "Product"
            elif any(x in title_lower for x in ["ops", "operation", "hr", "people", "recruit"]):
                department = "Operations"
            else:
                department = "Engineering"  # Default for Cursor

            # Location - check content for remote mentions
            full_text = soup.get_text().lower()
            if "remote" in full_text:
                location = "Remote"
            elif "new york" in full_text or "manhattan" in full_text:
                location = "New York, NY"
            else:
                location = "San Francisco, CA"

            return self._make_job(
                id=str(idx),
                title=title,
                department=department,
                location=location,
                url=url,
                description=description,
            )
        except Exception:
            return None
