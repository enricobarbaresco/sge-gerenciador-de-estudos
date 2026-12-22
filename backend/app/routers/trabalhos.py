from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.security import get_current_user
from app.models import Curso, Disciplina, Perfil, Trabalho
from app.routers.helpers import (
    get_owned_disciplina,
    get_owned_trabalho,
    resolve_temas_da_disciplina,
)
from app.schemas import TrabalhoCreate, TrabalhoOut, TrabalhoUpdate

router = APIRouter(prefix="/trabalhos", tags=["Trabalhos"])


@router.get("/", response_model=list[TrabalhoOut])
def listar_trabalhos(
    disciplina_id: int | None = Query(default=None),
    entregue: bool | None = Query(default=None),
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Trabalho]:
    query = (
        db.query(Trabalho)
        .options(joinedload(Trabalho.temas))
        .join(Disciplina, Trabalho.disciplina_id == Disciplina.id)
        .join(Curso, Disciplina.curso_id == Curso.id)
        .filter(Curso.perfil_id == current_user.id)
    )
    if disciplina_id is not None:
        query = query.filter(Trabalho.disciplina_id == disciplina_id)
    if entregue is not None:
        query = query.filter(Trabalho.entregue == entregue)
    return query.order_by(
        Trabalho.entregue, Trabalho.data_entrega, Trabalho.horario
    ).all()


@router.post("/", response_model=TrabalhoOut, status_code=status.HTTP_201_CREATED)
def criar_trabalho(
    payload: TrabalhoCreate,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Trabalho:
    get_owned_disciplina(db, payload.disciplina_id, current_user.id)
    temas = resolve_temas_da_disciplina(db, payload.disciplina_id, payload.tema_ids)
    dados = payload.model_dump(exclude={"tema_ids"})
    trabalho = Trabalho(**dados, temas=temas)
    db.add(trabalho)
    db.commit()
    db.refresh(trabalho)
    return trabalho


@router.get("/{trabalho_id}", response_model=TrabalhoOut)
def obter_trabalho(
    trabalho_id: int,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Trabalho:
    return get_owned_trabalho(db, trabalho_id, current_user.id)


@router.patch("/{trabalho_id}", response_model=TrabalhoOut)
def atualizar_trabalho(
    trabalho_id: int,
    payload: TrabalhoUpdate,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Trabalho:
    trabalho = get_owned_trabalho(db, trabalho_id, current_user.id)
    dados = payload.model_dump(exclude_unset=True, exclude={"tema_ids"})
    for campo, valor in dados.items():
        setattr(trabalho, campo, valor)
    if payload.tema_ids is not None:
        trabalho.temas = resolve_temas_da_disciplina(
            db, trabalho.disciplina_id, payload.tema_ids
        )
    db.commit()
    db.refresh(trabalho)
    return trabalho


@router.delete("/{trabalho_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_trabalho(
    trabalho_id: int,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    trabalho = get_owned_trabalho(db, trabalho_id, current_user.id)
    db.delete(trabalho)
    db.commit()
