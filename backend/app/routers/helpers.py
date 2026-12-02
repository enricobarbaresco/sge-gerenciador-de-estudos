from typing import TypeVar

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import Base
from app.models import Tema

ModelT = TypeVar("ModelT", bound=Base)


def get_or_404(db: Session, model: type[ModelT], obj_id: int, label: str) -> ModelT:
    """Busca um registro por ID ou retorna HTTP 404 caso não exista."""
    obj = db.get(model, obj_id)
    if obj is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{label} com id={obj_id} não encontrado(a).",
        )
    return obj


def resolve_temas_da_disciplina(
    db: Session, disciplina_id: int, tema_ids: list[int]
) -> list[Tema]:
    """Valida que todos os tema_ids existem e pertencem à mesma disciplina."""
    if not tema_ids:
        return []
    ids_unicos = list(dict.fromkeys(tema_ids))
    temas = db.query(Tema).filter(Tema.id.in_(ids_unicos)).all()
    if len(temas) != len(ids_unicos):
        encontrados = {t.id for t in temas}
        faltantes = [tid for tid in ids_unicos if tid not in encontrados]
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Temas não encontrados: {faltantes}.",
        )
    invalidos = [t.id for t in temas if t.disciplina_id != disciplina_id]
    if invalidos:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Os temas {invalidos} não pertencem à disciplina_id={disciplina_id}."
            ),
        )
    return temas
