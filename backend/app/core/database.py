from collections.abc import Generator
import ssl

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import settings

connect_args: dict = {}
if settings.DB_SSL:
    ctx = ssl.create_default_context(cafile=settings.DB_SSL_CA)
    connect_args["ssl"] = ctx

# pool_pre_ping=True evita erros de conexão expirada ("MySQL server has gone away")
engine = create_engine(
    settings.database_url,
    pool_pre_ping=True,
    echo=False,
    connect_args=connect_args,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """Classe base para todos os modelos ORM do SQLAlchemy."""


def get_db() -> Generator[Session, None, None]:
    """Dependência FastAPI que abre uma sessão do banco por requisição e a fecha ao final."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
