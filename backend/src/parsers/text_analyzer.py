"""
Data-driven extraction of skills and tools from job descriptions.
Skills = technical abilities (languages, frameworks, concepts)
Tools = SaaS products with subscriptions
"""
import re
from collections import Counter
from .taxonomy import SKILL_ALIASES, TOOL_ALIASES, ALL_ALIASES

# Company names to filter out
COMPANY_NAMES = {
    "openai", "anthropic", "deepmind", "google", "microsoft", "meta", "amazon",
    "apple", "nvidia", "tesla", "xai", "cursor", "synthesia", "elevenlabs",
    "lovable", "cohere", "stability", "midjourney", "runway", "hugging face",
}

# Patterns to identify boilerplate/about sections to remove
BOILERPLATE_PATTERNS = [
    # Investor mentions
    r"(?:founders?|operators?|investors?|backed by|funded by|investment from|capital from).*?(?:stripe|datadog|miro|webflow|accel|kleiner|sequoia|andreessen|benchmark|greylock|index|insight|general catalyst|tiger global|coatue|softbank|y combinator|yc|a16z)[\w\s,&]*?(?:\.|$)",
    # Company intro boilerplate
    r"(?:synthesia|elevenlabs|cursor|lovable) is (?:the world's|a leading|an ai).*?(?:series [a-f]|funding round|valuation|raised \$).*?(?:\.|$)",
    # Funding announcements
    r"following our recent.*?funding.*?(?:valuation|stands at).*?(?:\.|$)",
    r"our total funding exceeds.*?(?:investors?|capital).*?(?:\.|$)",
    # About company sections
    r"about (?:synthesia|elevenlabs|cursor|lovable|the company).*?(?=\n\n|\n[A-Z]|responsibilities|requirements|qualifications|what you|about the role|the role|we are looking)",
    # Form/application links (not tool requirements)
    r'href="[^"]*(?:form\.asana\.com|asana\.com/form)[^"]*"',
    r'form\.asana\.com[^\s<]*',
]

# Generic terms to exclude
NON_ITEM_TERMS = {
    # Business/HR terms
    "ai", "ml", "hr", "vp", "ceo", "cto", "cfo", "coo", "svp", "evp",
    "us", "uk", "eu", "ca", "ny", "sf", "la", "tx",
    "usd", "eur", "gbp", "ote", "arr", "mrr", "kpi", "roi", "roa",
    "gtm", "b2b", "b2c", "saas", "ipo", "vc", "pe", "m&a",
    "pnl", "p&l", "ebitda", "gaap", "sox", "gdpr", "ccpa", "hipaa",
    "ux", "ui", "pm", "prd", "qa", "uat", "sdlc", "agile",
    "okr", "nps", "csat", "mau", "dau", "wau", "ltv", "cac",
    "sla", "rto", "rpo", "mttr", "mttf", "slo", "sli",
    # Generic technical (not specific tools)
    "api", "sdk", "cli", "gui", "ide", "os", "vm", "ip", "dns", "ssl", "tls",
    "http", "https", "tcp", "udp", "ssh", "ftp", "smtp", "imap",
    "cpu", "gpu", "tpu", "ram", "ssd", "hdd", "io", "iops",
    "cv", "rl", "dl", "nn", "cnn", "rnn", "lstm", "gan", "vae",
    "agi", "asi", "ppo", "dpo", "sft",
    "ci", "cd", "devops", "mlops", "aiops", "devsecops",
    "etl", "elt", "olap", "oltp", "dw", "dwh", "bi",
    "poc", "mvp", "pov", "rfp", "rfi", "msa", "sow", "nda",
    "hq", "emea", "apac", "latam", "amer", "na",
    # Generic words
    "team", "teams", "go", "qualified", "mode", "linear", "segment",
}


class TextAnalyzer:
    """Extract skills and tools from job description text."""

    def __init__(self):
        self.company_names = {c.lower() for c in COMPANY_NAMES}
        self.non_item_terms = {t.lower() for t in NON_ITEM_TERMS}
        self.boilerplate_patterns = [
            re.compile(p, re.IGNORECASE | re.DOTALL)
            for p in BOILERPLATE_PATTERNS
        ]

    def _is_excluded(self, name: str) -> bool:
        """Check if a name should be excluded."""
        normalized = name.lower().strip()
        return (
            normalized in self.company_names or
            normalized in self.non_item_terms or
            len(normalized) < 2
        )

    def _clean_text(self, text: str) -> str:
        """Remove boilerplate sections that mention tools in non-requirement context."""
        cleaned = text

        # Remove URLs first (they contain tool names but aren't requirements)
        cleaned = re.sub(r'https?://[^\s<>"]+', ' ', cleaned)
        cleaned = re.sub(r'href="[^"]*"', ' ', cleaned)

        # Remove boilerplate patterns
        for pattern in self.boilerplate_patterns:
            cleaned = pattern.sub(" ", cleaned)
        return cleaned

    def extract_from_text(self, text: str) -> dict:
        """Extract skills and tools from text, returning categorized results."""
        if not text:
            return {"skills": Counter(), "tools": Counter()}

        # Remove boilerplate sections before analysis
        cleaned_text = self._clean_text(text)
        text_lower = cleaned_text.lower()
        skills = Counter()
        tools = Counter()

        # Match against known skills
        for alias, info in SKILL_ALIASES.items():
            pattern = r'\b' + re.escape(alias) + r'\b'
            matches = re.findall(pattern, text_lower, re.IGNORECASE)
            if matches and not self._is_excluded(alias):
                skills[info["name"]] += len(matches)

        # Match against known tools
        for alias, info in TOOL_ALIASES.items():
            pattern = r'\b' + re.escape(alias) + r'\b'
            matches = re.findall(pattern, text_lower, re.IGNORECASE)
            if matches and not self._is_excluded(alias):
                tools[info["name"]] += len(matches)

        return {"skills": skills, "tools": tools}

    def analyze_corpus(self, texts: list[str], min_count: int = 1, item_type: str = "all") -> list[dict]:
        """
        Analyze a corpus of texts and return item frequencies.
        item_type: "skills", "tools", or "all"
        """
        total_skills = Counter()
        total_tools = Counter()
        skill_doc_counts = Counter()
        tool_doc_counts = Counter()

        for text in texts:
            result = self.extract_from_text(text)

            # Skills
            total_skills.update(result["skills"])
            for skill in result["skills"]:
                skill_doc_counts[skill] += 1

            # Tools
            total_tools.update(result["tools"])
            for tool in result["tools"]:
                tool_doc_counts[tool] += 1

        results = []
        total_docs = len(texts) or 1

        # Add skills
        if item_type in ("skills", "all"):
            for name, count in total_skills.most_common():
                if skill_doc_counts[name] >= min_count:
                    info = next((v for k, v in SKILL_ALIASES.items() if v["name"] == name), {})
                    results.append({
                        "name": name,
                        "type": "skill",
                        "category": info.get("category", "other"),
                        "total_mentions": count,
                        "job_count": skill_doc_counts[name],
                        "percentage": round(skill_doc_counts[name] / total_docs * 100, 1),
                    })

        # Add tools
        if item_type in ("tools", "all"):
            for name, count in total_tools.most_common():
                if tool_doc_counts[name] >= min_count:
                    info = next((v for k, v in TOOL_ALIASES.items() if v["name"] == name), {})
                    results.append({
                        "name": name,
                        "type": "tool",
                        "category": info.get("category", "other"),
                        "total_mentions": count,
                        "job_count": tool_doc_counts[name],
                        "percentage": round(tool_doc_counts[name] / total_docs * 100, 1),
                    })

        # Sort by job_count descending
        results.sort(key=lambda x: x["job_count"], reverse=True)
        return results
