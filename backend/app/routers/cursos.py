from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Curso, Perfil, VwProgressoCurso
from app.routers.helpers import get_or_404
from app.schemas import CursoCreate, CursoOut, CursoProgressoOut, CursoUpdate

router = APIRouter(prefix="/cursos", tags=["Cursos"])


@router.get("/", response_model=list[CursoOut])
def listar_cursos(
    perfil_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[Curso]:
    query = db.query(Curso)
    if perfil_id is not None:
        query = query.filter(Curso.perfil_id == perfil_id)
    return query.order_by(Curso.id).all()


@router.get("/progresso", response_model=list[CursoProgressoOut])
def listar_progresso_cursos(
    perfil_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[VwProgressoCurso]:
    query = db.query(VwProgressoCurso)
    if perfil_id is not None:
        query = query.filter(VwProgressoCurso.perfil_id == perfil_id)
    return query.order_by(VwProgressoCurso.curso_id).all()


@router.post("/", response_model=CursoOut, status_code=status.HTTP_201_CREATED)
def criar_curso(payload: CursoCreate, db: Session = Depends(get_db)) -> Curso:
    get_or_404(db, Perfil, payload.perfil_id, "Perfil")
    curso = Curso(**payload.model_dump())
    db.add(curso)
    db.commit()
    db.refresh(curso)
    return curso


@router.get("/{curso_id}", response_model=CursoOut)
def obter_curso(curso_id: int, db: Session = Depends(get_db)) -> Curso:
    return get_or_404(db, Curso, curso_id, "Curso")


@router.get("/{curso_id}/progresso", response_model=CursoProgressoOut)
def obter_progresso_curso(
    curso_id: int, db: Session = Depends(get_db)
) -> VwProgressoCurso:
    progresso = (
        db.query(VwProgressoCurso)
        .filter(VwProgressoCurso.curso_id == curso_id)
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
    curso_id: int, payload: CursoUpdate, db: Session = Depends(get_db)
) -> Curso:
    curso = get_or_404(db, Curso, curso_id, "Curso")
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
def deletar_curso(curso_id: int, db: Session = Depends(get_db)) -> None:
    curso = get_or_404(db, Curso, curso_id, "Curso")
    db.delete(curso)
    db.commit()
