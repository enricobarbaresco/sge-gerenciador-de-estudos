from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Curso, Disciplina, VwProgressoDisciplina
from app.routers.helpers import get_or_404
from app.schemas import (
    DisciplinaCreate,
    DisciplinaOut,
    DisciplinaProgressoOut,
    DisciplinaUpdate,
)

router = APIRouter(prefix="/disciplinas", tags=["Disciplinas"])


@router.get("/", response_model=list[DisciplinaOut])
def listar_disciplinas(
    curso_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[Disciplina]:
    query = db.query(Disciplina)
    if curso_id is not None:
        query = query.filter(Disciplina.curso_id == curso_id)
    return query.order_by(Disciplina.id).all()


@router.get("/progresso", response_model=list[DisciplinaProgressoOut])
def listar_progresso_disciplinas(
    curso_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[VwProgressoDisciplina]:
    query = db.query(VwProgressoDisciplina)
    if curso_id is not None:
        query = query.filter(VwProgressoDisciplina.curso_id == curso_id)
    return query.order_by(VwProgressoDisciplina.disciplina_id).all()


@router.post("/", response_model=DisciplinaOut, status_code=status.HTTP_201_CREATED)
def criar_disciplina(
    payload: DisciplinaCreate, db: Session = Depends(get_db)
) -> Disciplina:
    get_or_404(db, Curso, payload.curso_id, "Curso")
    disciplina = Disciplina(**payload.model_dump())
    db.add(disciplina)
    db.commit()
    db.refresh(disciplina)
    return disciplina


@router.get("/{disciplina_id}", response_model=DisciplinaOut)
def obter_disciplina(
    disciplina_id: int, db: Session = Depends(get_db)
) -> Disciplina:
    return get_or_404(db, Disciplina, disciplina_id, "Disciplina")


@router.get("/{disciplina_id}/progresso", response_model=DisciplinaProgressoOut)
def obter_progresso_disciplina(
    disciplina_id: int, db: Session = Depends(get_db)
) -> VwProgressoDisciplina:
    progresso = (
        db.query(VwProgressoDisciplina)
        .filter(VwProgressoDisciplina.disciplina_id == disciplina_id)
        .first()
    )
    if progresso is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Disciplina com id={disciplina_id} não encontrada.",
        )
    return progresso


@router.patch("/{disciplina_id}", response_model=DisciplinaOut)
def atualizar_disciplina(
    disciplina_id: int, payload: DisciplinaUpdate, db: Session = Depends(get_db)
) -> Disciplina:
    disciplina = get_or_404(db, Disciplina, disciplina_id, "Disciplina")
    for campo, valor in payload.model_dump(exclude_unset=True).items():
        setattr(disciplina, campo, valor)
    db.commit()
    db.refresh(disciplina)
    return disciplina


@router.delete("/{disciplina_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_disciplina(disciplina_id: int, db: Session = Depends(get_db)) -> None:
    disciplina = get_or_404(db, Disciplina, disciplina_id, "Disciplina")
    db.delete(disciplina)
    db.commit()
