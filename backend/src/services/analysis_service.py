import re
from collections import Counter, defaultdict
from .storage import StorageService
from ..parsers.taxonomy import SKILL_TAXONOMY, TOOL_TAXONOMY, SKILL_ALIASES, TOOL_ALIASES
from ..parsers.text_analyzer import BOILERPLATE_PATTERNS

# Pre-compile boilerplate patterns for efficiency
_BOILERPLATE_COMPILED = [
    re.compile(p, re.IGNORECASE | re.DOTALL)
    for p in BOILERPLATE_PATTERNS
]


def _clean_job_text(text: str) -> str:
    """Remove URLs, boilerplate, and other non-requirement content from job text."""
    # Remove URLs (they contain tool names but aren't requirements)
    cleaned = re.sub(r'https?://[^\s<>"]+', ' ', text)
    cleaned = re.sub(r'href="[^"]*"', ' ', cleaned)
    # Remove HTML tags
    cleaned = re.sub(r'<[^>]+>', ' ', cleaned)
    # Remove boilerplate sections (investor mentions, company intros, etc.)
    for pattern in _BOILERPLATE_COMPILED:
        cleaned = pattern.sub(' ', cleaned)
    return cleaned.lower()


# Pre-compile word boundary patterns for all aliases
_SKILL_PATTERNS = {}
for alias, info in SKILL_ALIASES.items():
    # Use word boundaries to avoid partial matches (e.g., "aws" in "laws")
    pattern = r'\b' + re.escape(alias) + r'\b'
    _SKILL_PATTERNS[alias] = (re.compile(pattern, re.IGNORECASE), info)

_TOOL_PATTERNS = {}
for alias, info in TOOL_ALIASES.items():
    pattern = r'\b' + re.escape(alias) + r'\b'
    _TOOL_PATTERNS[alias] = (re.compile(pattern, re.IGNORECASE), info)


def _match_skills(text: str) -> set[str]:
    """Match skills in text using word boundaries."""
    found = set()
    for alias, (pattern, info) in _SKILL_PATTERNS.items():
        if pattern.search(text):
            found.add(info["name"])
    return found


def _match_tools(text: str) -> set[str]:
    """Match tools in text using word boundaries."""
    found = set()
    for alias, (pattern, info) in _TOOL_PATTERNS.items():
        if pattern.search(text):
            found.add(info["name"])
    return found


def _match_tools_by_category(text: str) -> dict[str, set[str]]:
    """Match tools in text, grouped by category."""
    found = defaultdict(set)
    for alias, (pattern, info) in _TOOL_PATTERNS.items():
        if pattern.search(text):
            found[info["category"]].add(info["name"])
    return dict(found)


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
        all_companies = set()
        remote_count = 0

        for job in jobs:
            all_skills.update(job.get("skills", []))
            all_companies.add(job.get("company", ""))
            if job.get("is_remote"):
                remote_count += 1

        total = len(jobs) or 1
        return {
            "total_jobs": len(jobs),
            "total_companies": len(all_companies),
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

    def get_company_departments(self) -> list[dict]:
        """Get department breakdown per company for stacked bar chart."""
        jobs = self.storage.get_all_jobs()
        result = {}

        # Define department classification
        def classify_department(dept: str, title: str) -> str:
            dept_lower = dept.lower()
            title_lower = title.lower()

            if "research" in dept_lower or "research" in title_lower:
                return "Research"
            if "engineer" in dept_lower or "engineer" in title_lower or "software" in dept_lower:
                return "Engineering"
            if "product" in dept_lower or "product" in title_lower:
                return "Product"
            if "design" in dept_lower or "design" in title_lower:
                return "Design"
            if "sales" in dept_lower or "business" in dept_lower or "sales" in title_lower:
                return "Sales"
            if "operations" in dept_lower or "ops" in dept_lower or "hr" in dept_lower or "people" in dept_lower:
                return "Operations"
            return "Other"

        for job in jobs:
            company = job["company"]
            if company not in result:
                result[company] = Counter()

            category = classify_department(
                job.get("department", ""),
                job.get("title", "")
            )
            result[company][category] += 1

        # Convert to list format for frontend
        output = []
        for company, counts in result.items():
            categories = [
                {"name": cat, "value": count}
                for cat, count in counts.most_common()
            ]
            output.append({
                "company": company,
                "total_jobs": sum(counts.values()),
                "categories": categories,
            })

        # Sort by total jobs descending
        output.sort(key=lambda x: x["total_jobs"], reverse=True)
        return output

    def get_tools_by_category(self) -> list[dict]:
        """Get tools organized by category with counts."""
        jobs = self.storage.get_all_jobs()
        category_tools = defaultdict(Counter)

        for job in jobs:
            text = _clean_job_text(f"{job.get('title', '')} {job.get('description', '')}")
            # Use word boundary matching
            for alias, (pattern, info) in _TOOL_PATTERNS.items():
                if pattern.search(text):
                    category_tools[info["category"]][info["name"]] += 1

        result = []
        for category, tools in category_tools.items():
            tool_list = [
                {"name": name, "count": count}
                for name, count in tools.most_common()
            ]
            result.append({
                "category": category,
                "display_name": category.replace("_", " ").title(),
                "tools": tool_list,
                "total": sum(tools.values()),
            })

        result.sort(key=lambda x: x["total"], reverse=True)
        return result

    def get_tools_by_company(self) -> list[dict]:
        """Get tool usage breakdown per company."""
        jobs = self.storage.get_all_jobs()
        company_tools = defaultdict(lambda: defaultdict(Counter))

        for job in jobs:
            company = job["company"]
            text = _clean_job_text(f"{job.get('title', '')} {job.get('description', '')}")
            # Use word boundary matching
            for alias, (pattern, info) in _TOOL_PATTERNS.items():
                if pattern.search(text):
                    company_tools[company][info["category"]][info["name"]] += 1

        result = []
        for company, categories in company_tools.items():
            cat_data = []
            for category, tools in categories.items():
                cat_data.append({
                    "category": category,
                    "display_name": category.replace("_", " ").title(),
                    "tools": [{"name": n, "count": c} for n, c in tools.most_common(5)],
                    "total": sum(tools.values()),
                })
            cat_data.sort(key=lambda x: x["total"], reverse=True)
            result.append({
                "company": company,
                "categories": cat_data,
            })

        return result

    def get_tool_company_matrix(self, category: str = None) -> list[dict]:
        """Get tool usage matrix: which companies use which tools."""
        jobs = self.storage.get_all_jobs()
        matrix = defaultdict(lambda: defaultdict(int))

        for job in jobs:
            company = job["company"]
            text = _clean_job_text(f"{job.get('title', '')} {job.get('description', '')}")
            # Use word boundary matching
            for alias, (pattern, info) in _TOOL_PATTERNS.items():
                if category and info["category"] != category:
                    continue
                if pattern.search(text):
                    matrix[info["name"]][company] += 1

        result = []
        for tool, companies in matrix.items():
            result.append({
                "tool": tool,
                "companies": dict(companies),
                "total": sum(companies.values()),
            })

        result.sort(key=lambda x: x["total"], reverse=True)
        return result
