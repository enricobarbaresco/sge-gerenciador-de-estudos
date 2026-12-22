from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.routers import (
    auth,
    cursos,
    disciplinas,
    organizacao_semanal,
    perfis,
    provas,
    temas,
    trabalhos,
)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="API REST para organização acadêmica, cálculo automático de progresso e planner semanal.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["Saúde"])
def health_check(db: Session = Depends(get_db)) -> dict[str, str]:
    """Verifica se a API e a conexão com o MySQL estão operacionais."""
    try:
        db.execute(text("SELECT 1"))
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Falha ao conectar no MySQL: {exc}",
        ) from exc
    return {"status": "ok", "database": "connected"}


app.include_router(auth.router)
app.include_router(perfis.router)
app.include_router(cursos.router)
app.include_router(disciplinas.router)
app.include_router(temas.router)
app.include_router(trabalhos.router)
app.include_router(provas.router)
app.include_router(organizacao_semanal.router)
