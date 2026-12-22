import os
from pathlib import Path
from urllib.parse import quote_plus

from dotenv import load_dotenv

# Carrega variáveis do arquivo .env na pasta backend/
BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")


class Settings:
    """Configurações da aplicação carregadas via variáveis de ambiente."""

    PROJECT_NAME: str = "SGE — Sistema de Gerenciamento de Estudos"
    VERSION: str = "0.1.0"

    DB_HOST: str = os.getenv("DB_HOST", "127.0.0.1")
    DB_PORT: str = os.getenv("DB_PORT", "3306")
    DB_USER: str = os.getenv("DB_USER", "root")
    DB_PASSWORD: str = os.getenv("DB_PASSWORD", "")
    DB_NAME: str = os.getenv("DB_NAME", "sge_db")

    CORS_ORIGINS: list[str] = [
        origin.strip()
        for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
        if origin.strip()
    ]

    JWT_SECRET_KEY: str = os.getenv(
        "JWT_SECRET_KEY", "sge-dev-secret-key-alterar-em-producao"
    )
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = int(os.getenv("JWT_EXPIRE_MINUTES", "1440"))

    @property
    def database_url(self) -> str:
        """Monta a URL de conexão SQLAlchemy + PyMySQL com suporte a utf8mb4."""
        password_encoded = quote_plus(self.DB_PASSWORD)
        return (
            f"mysql+pymysql://{self.DB_USER}:{password_encoded}"
            f"@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}?charset=utf8mb4"
        )


settings = Settings()
