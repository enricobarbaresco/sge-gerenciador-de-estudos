from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models import Curso, Disciplina, Perfil, VwProgressoDisciplina
from app.routers.helpers import get_owned_curso, get_owned_disciplina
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
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Disciplina]:
    query = (
        db.query(Disciplina)
        .join(Curso, Disciplina.curso_id == Curso.id)
        .filter(Curso.perfil_id == current_user.id)
    )
    if curso_id is not None:
        query = query.filter(Disciplina.curso_id == curso_id)
    return query.order_by(Disciplina.id).all()


@router.get("/progresso", response_model=list[DisciplinaProgressoOut])
def listar_progresso_disciplinas(
    curso_id: int | None = Query(default=None),
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[VwProgressoDisciplina]:
    query = (
        db.query(VwProgressoDisciplina)
        .join(Curso, VwProgressoDisciplina.curso_id == Curso.id)
        .filter(Curso.perfil_id == current_user.id)
    )
    if curso_id is not None:
        query = query.filter(VwProgressoDisciplina.curso_id == curso_id)
    return query.order_by(VwProgressoDisciplina.disciplina_id).all()


@router.post("/", response_model=DisciplinaOut, status_code=status.HTTP_201_CREATED)
def criar_disciplina(
    payload: DisciplinaCreate,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Disciplina:
    get_owned_curso(db, payload.curso_id, current_user.id)
    disciplina = Disciplina(**payload.model_dump())
    db.add(disciplina)
    db.commit()
    db.refresh(disciplina)
    return disciplina


@router.get("/{disciplina_id}", response_model=DisciplinaOut)
def obter_disciplina(
    disciplina_id: int,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Disciplina:
    return get_owned_disciplina(db, disciplina_id, current_user.id)


@router.get("/{disciplina_id}/progresso", response_model=DisciplinaProgressoOut)
def obter_progresso_disciplina(
    disciplina_id: int,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> VwProgressoDisciplina:
    progresso = (
        db.query(VwProgressoDisciplina)
        .join(Curso, VwProgressoDisciplina.curso_id == Curso.id)
        .filter(
            VwProgressoDisciplina.disciplina_id == disciplina_id,
            Curso.perfil_id == current_user.id,
        )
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
    disciplina_id: int,
    payload: DisciplinaUpdate,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Disciplina:
    disciplina = get_owned_disciplina(db, disciplina_id, current_user.id)
    for campo, valor in payload.model_dump(exclude_unset=True).items():
        setattr(disciplina, campo, valor)
    db.commit()
    db.refresh(disciplina)
    return disciplina


@router.delete("/{disciplina_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_disciplina(
    disciplina_id: int,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    disciplina = get_owned_disciplina(db, disciplina_id, current_user.id)
    db.delete(disciplina)
    db.commit()
