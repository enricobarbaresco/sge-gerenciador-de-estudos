from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models import Curso, Disciplina, Perfil, Tema
from app.routers.helpers import get_owned_disciplina, get_owned_tema
from app.schemas import TemaCreate, TemaOut, TemaUpdate

router = APIRouter(prefix="/temas", tags=["Temas"])


@router.get("/", response_model=list[TemaOut])
def listar_temas(
    disciplina_id: int | None = Query(default=None),
    concluido: bool | None = Query(default=None),
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Tema]:
    query = (
        db.query(Tema)
        .join(Disciplina, Tema.disciplina_id == Disciplina.id)
        .join(Curso, Disciplina.curso_id == Curso.id)
        .filter(Curso.perfil_id == current_user.id)
    )
    if disciplina_id is not None:
        query = query.filter(Tema.disciplina_id == disciplina_id)
    if concluido is not None:
        query = query.filter(Tema.concluido == concluido)
    return query.order_by(Tema.id).all()


@router.post("/", response_model=TemaOut, status_code=status.HTTP_201_CREATED)
def criar_tema(
    payload: TemaCreate,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Tema:
    get_owned_disciplina(db, payload.disciplina_id, current_user.id)
    tema = Tema(**payload.model_dump())
    db.add(tema)
    db.commit()
    db.refresh(tema)
    return tema


@router.get("/{tema_id}", response_model=TemaOut)
def obter_tema(
    tema_id: int,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Tema:
    return get_owned_tema(db, tema_id, current_user.id)


@router.patch("/{tema_id}", response_model=TemaOut)
def atualizar_tema(
    tema_id: int,
    payload: TemaUpdate,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Tema:
    tema = get_owned_tema(db, tema_id, current_user.id)
    for campo, valor in payload.model_dump(exclude_unset=True).items():
        setattr(tema, campo, valor)
    db.commit()
    db.refresh(tema)
    return tema


@router.patch("/{tema_id}/toggle", response_model=TemaOut)
def alternar_conclusao_tema(
    tema_id: int,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Tema:
    tema = get_owned_tema(db, tema_id, current_user.id)
    tema.concluido = not tema.concluido
    db.commit()
    db.refresh(tema)
    return tema


@router.delete("/{tema_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_tema(
    tema_id: int,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    tema = get_owned_tema(db, tema_id, current_user.id)
    db.delete(tema)
    db.commit()
