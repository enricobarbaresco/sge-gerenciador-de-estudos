from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models import Curso, Perfil, VwProgressoCurso
from app.routers.helpers import get_owned_curso
from app.schemas import CursoCreate, CursoOut, CursoProgressoOut, CursoUpdate

router = APIRouter(prefix="/cursos", tags=["Cursos"])


@router.get("/", response_model=list[CursoOut])
def listar_cursos(
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Curso]:
    return (
        db.query(Curso)
        .filter(Curso.perfil_id == current_user.id)
        .order_by(Curso.id)
        .all()
    )


@router.get("/progresso", response_model=list[CursoProgressoOut])
def listar_progresso_cursos(
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[VwProgressoCurso]:
    return (
        db.query(VwProgressoCurso)
        .filter(VwProgressoCurso.perfil_id == current_user.id)
        .order_by(VwProgressoCurso.curso_id)
        .all()
    )


@router.post("/", response_model=CursoOut, status_code=status.HTTP_201_CREATED)
def criar_curso(
    payload: CursoCreate,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Curso:
    curso = Curso(**payload.model_dump(), perfil_id=current_user.id)
    db.add(curso)
    db.commit()
    db.refresh(curso)
    return curso


@router.get("/{curso_id}", response_model=CursoOut)
def obter_curso(
    curso_id: int,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Curso:
    return get_owned_curso(db, curso_id, current_user.id)


@router.get("/{curso_id}/progresso", response_model=CursoProgressoOut)
def obter_progresso_curso(
    curso_id: int,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> VwProgressoCurso:
    progresso = (
        db.query(VwProgressoCurso)
        .filter(
            VwProgressoCurso.curso_id == curso_id,
            VwProgressoCurso.perfil_id == current_user.id,
        )
        .first()
    )
    if progresso is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Curso com id={curso_id} não encontrado.",
        )
    return progresso


@router.patch("/{curso_id}", response_model=CursoOut)
def atualizar_curso(
    curso_id: int,
    payload: CursoUpdate,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Curso:
    curso = get_owned_curso(db, curso_id, current_user.id)
    dados = payload.model_dump(exclude_unset=True)
    nova_inicio = dados.get("data_inicio", curso.data_inicio)
    nova_termino = dados.get("data_termino", curso.data_termino)
    if nova_inicio and nova_termino and nova_termino < nova_inicio:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="data_termino deve ser maior ou igual a data_inicio.",
        )
    for campo, valor in dados.items():
        setattr(curso, campo, valor)
    db.commit()
    db.refresh(curso)
    return curso


@router.delete("/{curso_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_curso(
    curso_id: int,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    curso = get_owned_curso(db, curso_id, current_user.id)
    db.delete(curso)
    db.commit()
