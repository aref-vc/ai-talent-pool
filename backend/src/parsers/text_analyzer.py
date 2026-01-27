"""
Data-driven tool/technology extraction from job descriptions.
Analyzes full text to identify mentioned tools, not just match against predefined lists.
"""
import re
from collections import Counter

# Company names to filter out (they're not tools)
COMPANY_NAMES = {
    "openai", "anthropic", "deepmind", "google", "microsoft", "meta", "amazon",
    "apple", "nvidia", "tesla", "xai", "cursor", "synthesia", "elevenlabs",
    "lovable", "cohere", "stability", "midjourney", "runway", "hugging face",
    "databricks", "snowflake", "stripe", "plaid",  # These are also products
}

# Generic acronyms that aren't tools
NON_TOOL_ACRONYMS = {
    # Business/HR terms
    "ai", "ml", "hr", "vp", "ceo", "cto", "cfo", "coo", "svp", "evp",
    "us", "uk", "eu", "ca", "ny", "sf", "la", "tx",
    "usd", "eur", "gbp", "ote", "arr", "mrr", "kpi", "roi", "roa",
    "gtm", "b2b", "b2c", "saas", "ipo", "vc", "pe", "m&a",
    "pnl", "p&l", "ebitda", "gaap", "sox", "gdpr", "ccpa", "hipaa",
    "ux", "ui", "pm", "prd", "qa", "uat", "sdlc", "agile",
    "okr", "nps", "csat", "mau", "dau", "wau", "ltv", "cac",
    "sla", "rto", "rpo", "mttr", "mttf", "slo", "sli",
    # Generic technical
    "api", "sdk", "cli", "gui", "ide", "os", "vm", "ip", "dns", "ssl", "tls",
    "http", "https", "tcp", "udp", "ssh", "ftp", "smtp", "imap",
    "cpu", "gpu", "tpu", "ram", "ssd", "hdd", "io", "iops",
    "cv", "nlp", "rl", "dl", "nn", "cnn", "rnn", "lstm", "gan", "vae",
    "agi", "asi", "rlhf", "ppo", "dpo", "sft",
    "ci", "cd", "devops", "mlops", "aiops", "devsecops",
    "etl", "elt", "olap", "oltp", "dw", "dwh", "bi",
    "poc", "mvp", "pov", "rfp", "rfi", "msa", "sow", "nda",
    # Location/Other
    "hq", "emea", "apac", "latam", "amer", "na", "eu", "uk",
    "gdm", "li",  # Specific noise from these job boards
}

# Common words to exclude
STOP_WORDS = {
    # Common English
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with",
    "by", "from", "as", "is", "was", "are", "were", "been", "be", "have", "has", "had",
    "do", "does", "did", "will", "would", "could", "should", "may", "might", "must",
    "shall", "can", "need", "dare", "ought", "used", "it", "its", "this", "that",
    "these", "those", "i", "you", "he", "she", "we", "they", "what", "which", "who",
    "all", "each", "every", "both", "few", "more", "most", "other", "some", "such",
    "no", "nor", "not", "only", "own", "same", "so", "than", "too", "very", "just",
    # Job posting words
    "experience", "years", "team", "work", "working", "ability", "skills", "skill",
    "knowledge", "understanding", "strong", "excellent", "good", "great", "best",
    "company", "organization", "business", "industry", "market", "field", "role",
}

# Known tool/technology patterns (normalized to lowercase)
KNOWN_TOOLS = {
    # Cloud & Infrastructure
    "aws", "gcp", "azure", "kubernetes", "k8s", "docker", "terraform", "ansible",
    "jenkins", "circleci", "github", "gitlab", "bitbucket", "vercel", "netlify",
    "heroku", "digitalocean", "cloudflare", "nginx", "apache", "redis", "memcached",
    "pulumi", "vagrant", "packer",

    # Databases
    "postgresql", "postgres", "mysql", "mongodb", "dynamodb", "cassandra",
    "elasticsearch", "opensearch", "snowflake", "bigquery", "redshift", "clickhouse",
    "neo4j", "pinecone", "weaviate", "milvus", "qdrant", "chroma", "supabase",
    "firebase", "firestore", "sqlite", "cockroachdb", "planetscale", "neon",
    "timescaledb", "influxdb", "couchbase",

    # Languages & Runtimes
    "python", "javascript", "typescript", "java", "golang", "go", "rust", "c++", "cpp",
    "c#", "csharp", "ruby", "php", "swift", "kotlin", "scala", "haskell", "elixir",
    "clojure", "nodejs", "node.js", "deno", "bun",

    # ML/AI Frameworks & Tools
    "pytorch", "tensorflow", "jax", "keras", "scikit-learn", "sklearn", "pandas",
    "numpy", "scipy", "matplotlib", "jupyter", "mlflow", "wandb", "weights & biases",
    "huggingface", "transformers", "langchain", "llamaindex", "ray", "spark",
    "pyspark", "dask", "rapids", "triton", "tensorrt", "onnx", "vllm", "tgi",
    "ollama", "autogen", "crewai", "semantic kernel",

    # AI Models & Platforms
    "gpt", "gpt-4", "gpt-3", "chatgpt", "claude", "gemini", "llama", "mistral",
    "falcon", "codex", "copilot", "dall-e", "stable diffusion", "midjourney",

    # Web Frameworks
    "react", "next.js", "nextjs", "vue", "nuxt", "angular", "svelte", "sveltekit",
    "django", "flask", "fastapi", "express", "nestjs", "spring", "spring boot",
    "rails", "ruby on rails", "laravel", "graphql", "grpc", "trpc",

    # DevOps & Monitoring
    "datadog", "new relic", "newrelic", "splunk", "grafana", "prometheus",
    "pagerduty", "opsgenie", "sentry", "logstash", "kibana", "jaeger", "zipkin",
    "dynatrace", "sumologic", "loggly", "papertrail", "honeycomb", "lightstep",
    "argocd", "flux", "spinnaker", "harness",

    # CRM & Sales Tools
    "salesforce", "hubspot", "zendesk", "intercom", "freshdesk", "pipedrive",
    "zoho", "gong", "outreach", "salesloft", "marketo", "pardot", "eloqua",
    "drift", "qualified", "chilipiper", "apollo", "zoominfo", "clearbit",
    "6sense", "demandbase",

    # ERP & Finance
    "netsuite", "sap", "oracle", "workday", "quickbooks", "xero", "sage",
    "stripe", "plaid", "braintree", "adyen", "square", "coupa", "concur",
    "expensify", "bill.com", "ramp", "brex", "mercury",

    # Collaboration & Project Management
    "slack", "microsoft teams", "teams", "zoom", "discord", "notion", "confluence",
    "jira", "linear", "asana", "monday.com", "monday", "trello", "clickup",
    "basecamp", "airtable", "coda", "miro", "figma", "sketch", "invision",

    # Analytics & BI
    "amplitude", "mixpanel", "segment", "looker", "tableau", "power bi", "powerbi",
    "metabase", "mode", "dbt", "fivetran", "airbyte", "stitch", "heap", "fullstory",
    "hotjar", "posthog", "rudderstack", "census", "hightouch", "google analytics",

    # Security & Identity
    "okta", "auth0", "onelogin", "duo", "crowdstrike", "sentinelone", "snyk",
    "sonarqube", "hashicorp vault", "vault", "1password", "lastpass", "cyberark",
    "ping identity", "forgerock",

    # Data Engineering
    "airflow", "dagster", "prefect", "kafka", "rabbitmq", "pulsar", "flink",
    "beam", "databricks", "delta lake", "iceberg", "hudi", "trino", "presto",
    "druid", "clickhouse", "materialize",

    # Testing & QA
    "jest", "mocha", "cypress", "playwright", "selenium", "pytest", "junit",
    "testng", "cucumber", "postman", "insomnia", "k6", "locust", "gatling",

    # Communication & Marketing
    "twilio", "sendgrid", "mailchimp", "braze", "iterable", "customer.io",
    "klaviyo", "attentive", "postscript",
}


class TextAnalyzer:
    """Extract tools and technologies from job description text."""

    def __init__(self):
        self.company_names = {c.lower() for c in COMPANY_NAMES}
        self.non_tool_acronyms = {a.lower() for a in NON_TOOL_ACRONYMS}
        self.stop_words = {s.lower() for s in STOP_WORDS}
        self.known_tools = {t.lower() for t in KNOWN_TOOLS}

    def _normalize_name(self, name: str) -> str:
        """Normalize tool name for deduplication."""
        name = name.lower().strip()
        # Common normalizations
        normalizations = {
            "next.js": "nextjs",
            "node.js": "nodejs",
            "vue.js": "vuejs",
            "react.js": "reactjs",
        }
        return normalizations.get(name, name)

    def _is_excluded(self, name: str) -> bool:
        """Check if a name should be excluded."""
        normalized = self._normalize_name(name)
        return (
            normalized in self.company_names or
            normalized in self.non_tool_acronyms or
            normalized in self.stop_words or
            len(normalized) < 2
        )

    def extract_candidates(self, text: str) -> Counter:
        """Extract candidate tool/technology names from text."""
        if not text:
            return Counter()

        candidates = Counter()
        text_lower = text.lower()

        # Method 1: Match known tools (highest priority)
        for tool in self.known_tools:
            # Use word boundaries for matching
            pattern = r'\b' + re.escape(tool) + r'\b'
            matches = re.findall(pattern, text_lower, re.IGNORECASE)
            if matches:
                normalized = self._normalize_name(tool)
                if not self._is_excluded(normalized):
                    candidates[normalized] += len(matches)

        # Method 2: Find CamelCase/PascalCase words (e.g., TensorFlow, BigQuery)
        camel_matches = re.findall(r'\b[A-Z][a-z]+(?:[A-Z][a-z]+)+\b', text)
        for match in camel_matches:
            normalized = self._normalize_name(match)
            if not self._is_excluded(normalized):
                candidates[normalized] += 1

        # Method 3: Find tech-style names (word.js, word.io, etc.)
        tech_patterns = [
            (r'\b([A-Za-z]+)\.js\b', '.js'),
            (r'\b([A-Za-z]+)\.io\b', '.io'),
            (r'\b([A-Za-z]+)\.ai\b', '.ai'),
            (r'\b([A-Za-z]+)\.py\b', '.py'),
        ]
        for pattern, suffix in tech_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                full_name = f"{match.lower()}{suffix}"
                normalized = self._normalize_name(full_name)
                if not self._is_excluded(normalized):
                    candidates[normalized] += 1

        return candidates

    def analyze_corpus(self, texts: list[str], min_count: int = 3) -> list[dict]:
        """Analyze a corpus of texts and return tool frequencies."""
        total_counts = Counter()
        doc_counts = Counter()

        for text in texts:
            doc_tools = self.extract_candidates(text)
            total_counts.update(doc_tools)
            for tool in doc_tools:
                doc_counts[tool] += 1

        # Filter and format results
        results = []
        for tool, count in total_counts.most_common():
            if count >= min_count:
                results.append({
                    "name": tool,
                    "total_mentions": count,
                    "job_count": doc_counts[tool],
                    "is_known": tool in self.known_tools,
                })

        return results
