from typing import Any
from .base import BaseScraper


class PlaywrightScraper(BaseScraper):
    """Scraper for JS-heavy pages using Playwright (OpenAI, ElevenLabs)."""

    async def scrape(self) -> list[dict[str, Any]]:
        jobs = []

        try:
            from playwright.async_api import async_playwright

            async with async_playwright() as p:
                browser = await p.chromium.launch(headless=True)
                page = await browser.new_page()
                await page.goto(self.base_url, wait_until="networkidle")

                # Wait for job listings to load
                await page.wait_for_timeout(2000)

                if "openai.com" in self.base_url:
                    jobs = await self._scrape_openai(page)
                elif "elevenlabs.io" in self.base_url:
                    jobs = await self._scrape_elevenlabs(page)

                await browser.close()

        except ImportError:
            # Playwright not installed, return empty
            pass

        return jobs

    async def _scrape_openai(self, page) -> list[dict]:
        jobs = []
        # OpenAI uses a custom React app for their careers page
        job_elements = await page.query_selector_all('[data-testid="job-listing"], .job-listing, a[href*="/careers/"]')

        for idx, elem in enumerate(job_elements):
            try:
                title = await elem.inner_text()
                href = await elem.get_attribute("href") or ""

                if title and len(title) > 3:
                    jobs.append(self._make_job(
                        id=str(idx),
                        title=title.strip(),
                        department="Engineering",
                        location="San Francisco, CA",
                        url=f"https://openai.com{href}" if href.startswith("/") else href,
                    ))
            except Exception:
                continue

        return jobs

    async def _scrape_elevenlabs(self, page) -> list[dict]:
        jobs = []
        # ElevenLabs careers page structure
        job_elements = await page.query_selector_all('a[href*="/careers/"], .job-card, [class*="job"]')

        for idx, elem in enumerate(job_elements):
            try:
                title = await elem.inner_text()
                href = await elem.get_attribute("href") or ""

                if title and len(title) > 3:
                    jobs.append(self._make_job(
                        id=str(idx),
                        title=title.strip(),
                        department="Engineering",
                        location="Remote",
                        url=f"https://elevenlabs.io{href}" if href.startswith("/") else href,
                    ))
            except Exception:
                continue

        return jobs
