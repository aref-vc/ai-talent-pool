from .base import BaseScraper
from .greenhouse import GreenhouseScraper
from .ashby import AshbyScraper
from .cursor import CursorScraper


SCRAPER_CONFIG = {
    "deepmind": {
        "class": GreenhouseScraper,
        "name": "Google DeepMind",
        "url": "https://job-boards.greenhouse.io/deepmind",
    },
    "anthropic": {
        "class": GreenhouseScraper,
        "name": "Anthropic",
        "url": "https://job-boards.greenhouse.io/anthropic",
    },
    "xai": {
        "class": GreenhouseScraper,
        "name": "X-AI",
        "url": "https://job-boards.greenhouse.io/xai",
    },
    "synthesia": {
        "class": AshbyScraper,
        "name": "Synthesia",
        "url": "https://jobs.ashbyhq.com/synthesia",
    },
    "lovable": {
        "class": AshbyScraper,
        "name": "Lovable",
        "url": "https://jobs.ashbyhq.com/lovable",
    },
    "cursor": {
        "class": CursorScraper,
        "name": "Cursor",
        "url": "https://cursor.com/careers",
    },
    "openai": {
        "class": AshbyScraper,
        "name": "OpenAI",
        "url": "https://jobs.ashbyhq.com/openai",
    },
    "elevenlabs": {
        "class": AshbyScraper,
        "name": "ElevenLabs",
        "url": "https://jobs.ashbyhq.com/elevenlabs",
    },
}


class ScraperRegistry:
    def get_scraper(self, company_id: str) -> BaseScraper:
        if company_id not in SCRAPER_CONFIG:
            raise ValueError(f"Unknown company: {company_id}")

        config = SCRAPER_CONFIG[company_id]
        return config["class"](
            company_id=company_id,
            company_name=config["name"],
            base_url=config["url"],
        )

    def list_companies(self) -> list[str]:
        return list(SCRAPER_CONFIG.keys())
