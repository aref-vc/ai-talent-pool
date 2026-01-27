from typing import Any
from .skill_extractor import SkillExtractor


class JobNormalizer:
    def __init__(self):
        self.skill_extractor = SkillExtractor()

    def normalize(self, job: dict[str, Any]) -> dict[str, Any]:
        """Normalize a job and extract skills."""
        # Combine all text for skill extraction
        text_parts = [
            job.get("title", ""),
            job.get("description", ""),
            job.get("department", ""),
        ]
        full_text = " ".join(text_parts)

        # Extract skills
        skills = self.skill_extractor.extract_skill_names(full_text)

        # Normalize location
        location = job.get("location", "Unknown")
        is_remote = job.get("is_remote", False) or "remote" in location.lower()

        # Normalize department
        department = self._normalize_department(job.get("department", ""))

        return {
            "id": job.get("id", ""),
            "title": job.get("title", ""),
            "company": job.get("company", ""),
            "department": department,
            "location": location,
            "url": job.get("url", ""),
            "is_remote": is_remote,
            "skills": skills,
            "description": job.get("description", ""),
        }

    def _normalize_department(self, dept: str) -> str:
        """Normalize department names."""
        dept_lower = dept.lower()

        if any(x in dept_lower for x in ["engineer", "software", "platform", "infrastructure"]):
            return "Engineering"
        if any(x in dept_lower for x in ["research", "science", "ml", "ai"]):
            return "Research"
        if any(x in dept_lower for x in ["product", "design"]):
            return "Product"
        if any(x in dept_lower for x in ["sales", "business", "revenue"]):
            return "Sales"
        if any(x in dept_lower for x in ["hr", "people", "talent", "recruiting"]):
            return "People"
        if any(x in dept_lower for x in ["legal", "finance", "operations"]):
            return "Operations"
        if any(x in dept_lower for x in ["marketing", "growth", "content"]):
            return "Marketing"

        return dept if dept else "Other"
