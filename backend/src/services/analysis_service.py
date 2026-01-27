from collections import Counter
from .storage import StorageService
from ..parsers.taxonomy import SKILL_TAXONOMY, TOOL_TAXONOMY, SKILL_ALIASES, TOOL_ALIASES


class AnalysisService:
    def __init__(self):
        self.storage = StorageService()

        # Build category mappings
        self.skill_categories = {}
        for category, skills in SKILL_TAXONOMY.items():
            for skill_name in skills.keys():
                self.skill_categories[skill_name] = category

        self.tool_categories = {}
        for category, tools in TOOL_TAXONOMY.items():
            for tool_name in tools.keys():
                self.tool_categories[tool_name] = category

    def get_overview(self) -> dict:
        jobs = self.storage.get_all_jobs()
        all_skills = set()
        remote_count = 0

        for job in jobs:
            all_skills.update(job.get("skills", []))
            if job.get("is_remote"):
                remote_count += 1

        total = len(jobs) or 1
        return {
            "total_jobs": len(jobs),
            "total_companies": 8,
            "total_skills": len(all_skills),
            "remote_percentage": round(remote_count / total * 100, 1),
        }

    def get_all_skills(self) -> list[dict]:
        """Get skills only (not tools)."""
        jobs = self.storage.get_all_jobs()
        skill_counts = Counter()

        for job in jobs:
            for skill in job.get("skills", []):
                # Only include if it's a known skill (not a tool)
                if skill in self.skill_categories:
                    skill_counts[skill] += 1

        total = len(jobs) or 1
        return [
            {
                "id": skill.lower().replace(" ", "-"),
                "name": skill,
                "category": self.skill_categories.get(skill, "other"),
                "count": count,
                "percentage": round(count / total * 100, 1),
            }
            for skill, count in skill_counts.items()
        ]

    def get_skills_ranking(self) -> list[dict]:
        skills = self.get_all_skills()
        return sorted(skills, key=lambda x: x["count"], reverse=True)

    def get_by_company(self) -> list[dict]:
        jobs = self.storage.get_all_jobs()
        result = {}

        for job in jobs:
            company = job["company"]
            if company not in result:
                result[company] = {
                    "company": company,
                    "total_jobs": 0,
                    "research_jobs": 0,
                    "engineering_jobs": 0,
                    "remote_jobs": 0,
                    "senior_jobs": 0,
                }

            result[company]["total_jobs"] += 1
            dept = job.get("department", "").lower()
            title = job.get("title", "").lower()

            if "research" in dept or "research" in title:
                result[company]["research_jobs"] += 1
            if "engineer" in dept or "engineer" in title:
                result[company]["engineering_jobs"] += 1
            if job.get("is_remote"):
                result[company]["remote_jobs"] += 1
            if "senior" in title or "staff" in title or "principal" in title:
                result[company]["senior_jobs"] += 1

        return list(result.values())

    def get_by_department(self) -> list[dict]:
        jobs = self.storage.get_all_jobs()
        dept_counts = Counter(job.get("department", "Other") for job in jobs)
        total = len(jobs) or 1

        return [
            {"department": dept, "count": count, "percentage": round(count / total * 100, 1)}
            for dept, count in dept_counts.most_common()
        ]

    def get_skill_matrix(self) -> list[dict]:
        jobs = self.storage.get_all_jobs()
        matrix = {}

        for job in jobs:
            company = job["company"]
            for skill in job.get("skills", []):
                key = (company, skill)
                matrix[key] = matrix.get(key, 0) + 1

        return [
            {"company": company, "skill": skill, "count": count}
            for (company, skill), count in matrix.items()
        ]
