from pathlib import Path
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    port: int = 8012
    env: str = "development"
    data_dir: Path = Path(__file__).parent.parent / "data"

    @property
    def jobs_dir(self) -> Path:
        return self.data_dir / "jobs"

    @property
    def normalized_dir(self) -> Path:
        return self.data_dir / "normalized"

    @property
    def aggregated_dir(self) -> Path:
        return self.data_dir / "aggregated"

    @property
    def taxonomy_dir(self) -> Path:
        return self.data_dir / "taxonomy"

    class Config:
        env_file = ".env"


settings = Settings()
