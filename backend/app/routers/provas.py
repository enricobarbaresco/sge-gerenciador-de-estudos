from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.models import Disciplina, Prova
from app.routers.helpers import get_or_404, resolve_temas_da_disciplina
from app.schemas import ProvaCreate, ProvaOut, ProvaUpdate

router = APIRouter(prefix="/provas", tags=["Provas"])


@router.get("/", response_model=list[ProvaOut])
def listar_provas(
    disciplina_id: int | None = Query(default=None),
    concluida: bool | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[Prova]:
    query = db.query(Prova).options(joinedload(Prova.temas))
    if disciplina_id is not None:
        query = query.filter(Prova.disciplina_id == disciplina_id)
    if concluida is not None:
        query = query.filter(Prova.concluida == concluida)
    return query.order_by(Prova.concluida, Prova.data_realizacao, Prova.horario).all()


@router.post("/", response_model=ProvaOut, status_code=status.HTTP_201_CREATED)
def criar_prova(payload: ProvaCreate, db: Session = Depends(get_db)) -> Prova:
    get_or_404(db, Disciplina, payload.disciplina_id, "Disciplina")
    temas = resolve_temas_da_disciplina(db, payload.disciplina_id, payload.tema_ids)
    dados = payload.model_dump(exclude={"tema_ids"})
    prova = Prova(**dados, temas=temas)
    db.add(prova)
    db.commit()
    db.refresh(prova)
    return prova


@router.get("/{prova_id}", response_model=ProvaOut)
def obter_prova(prova_id: int, db: Session = Depends(get_db)) -> Prova:
    return get_or_404(db, Prova, prova_id, "Prova")


@router.patch("/{prova_id}", response_model=ProvaOut)
def atualizar_prova(
    prova_id: int, payload: ProvaUpdate, db: Session = Depends(get_db)
) -> Prova:
    prova = get_or_404(db, Prova, prova_id, "Prova")
    dados = payload.model_dump(exclude_unset=True, exclude={"tema_ids"})
    for campo, valor in dados.items():
        setattr(prova, campo, valor)
    if payload.tema_ids is not None:
        prova.temas = resolve_temas_da_disciplina(
            db, prova.disciplina_id, payload.tema_ids
        )
    db.commit()
    db.refresh(prova)
    return prova


@router.delete("/{prova_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_prova(prova_id: int, db: Session = Depends(get_db)) -> None:
    prova = get_or_404(db, Prova, prova_id, "Prova")
    db.delete(prova)
    db.commit()
