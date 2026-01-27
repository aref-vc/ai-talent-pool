import re
from .taxonomy import SKILL_ALIASES, SKILL_TAXONOMY


class SkillExtractor:
    def __init__(self):
        self.aliases = SKILL_ALIASES
        # Build regex patterns for each alias
        self.patterns = []
        for alias in self.aliases.keys():
            # Escape special regex characters
            escaped = re.escape(alias)
            # Word boundary matching
            pattern = rf"\b{escaped}\b"
            self.patterns.append((pattern, alias))

    def extract(self, text: str) -> list[dict]:
        """Extract skills from text with their categories."""
        if not text:
            return []

        text_lower = text.lower()
        found_skills = {}

        for pattern, alias in self.patterns:
            if re.search(pattern, text_lower, re.IGNORECASE):
                skill_info = self.aliases[alias]
                skill_name = skill_info["name"]
                if skill_name not in found_skills:
                    found_skills[skill_name] = {
                        "name": skill_name,
                        "category": skill_info["category"],
                        "matched_text": alias,
                    }

        return list(found_skills.values())

    def extract_skill_names(self, text: str) -> list[str]:
        """Extract just skill names from text."""
        skills = self.extract(text)
        return [s["name"] for s in skills]

    def get_all_skills(self) -> list[dict]:
        """Get all skills in the taxonomy."""
        result = []
        for category, skills in SKILL_TAXONOMY.items():
            for skill_name in skills.keys():
                result.append({"name": skill_name, "category": category})
        return result
