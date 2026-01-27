from fastapi import APIRouter, BackgroundTasks

from ..services.scrape_service import ScrapeService

router = APIRouter()
scrape_service = ScrapeService()


@router.post("/run")
async def run_all_scrapers(background_tasks: BackgroundTasks):
    background_tasks.add_task(scrape_service.run_all)
    return {"status": "started", "message": "Scraping all companies"}


@router.post("/run/{company}")
async def run_company_scraper(company: str, background_tasks: BackgroundTasks):
    background_tasks.add_task(scrape_service.run_company, company)
    return {"status": "started", "message": f"Scraping {company}"}


@router.get("/status")
async def get_scraper_status():
    return scrape_service.get_status()
