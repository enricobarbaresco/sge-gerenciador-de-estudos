from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import DiaSemanaEnum, ItemOrganizacaoSemanal, Perfil
from app.routers.helpers import get_or_404
from app.schemas import ItemSemanalCreate, ItemSemanalOut, ItemSemanalUpdate

router = APIRouter(prefix="/itens-semanais", tags=["Organização Semanal"])


@router.get("/", response_model=list[ItemSemanalOut])
def listar_itens_semanais(
    perfil_id: int | None = Query(default=None),
    dia_semana: DiaSemanaEnum | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[ItemOrganizacaoSemanal]:
    query = db.query(ItemOrganizacaoSemanal)
    if perfil_id is not None:
        query = query.filter(ItemOrganizacaoSemanal.perfil_id == perfil_id)
    if dia_semana is not None:
        query = query.filter(ItemOrganizacaoSemanal.dia_semana == dia_semana)
    return query.order_by(
        ItemOrganizacaoSemanal.dia_semana, ItemOrganizacaoSemanal.horario
    ).all()


@router.post("/", response_model=ItemSemanalOut, status_code=status.HTTP_201_CREATED)
def criar_item_semanal(
    payload: ItemSemanalCreate, db: Session = Depends(get_db)
) -> ItemOrganizacaoSemanal:
    get_or_404(db, Perfil, payload.perfil_id, "Perfil")
    item = ItemOrganizacaoSemanal(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.get("/{item_id}", response_model=ItemSemanalOut)
def obter_item_semanal(
    item_id: int, db: Session = Depends(get_db)
) -> ItemOrganizacaoSemanal:
    return get_or_404(db, ItemOrganizacaoSemanal, item_id, "Item semanal")


@router.patch("/{item_id}", response_model=ItemSemanalOut)
def atualizar_item_semanal(
    item_id: int, payload: ItemSemanalUpdate, db: Session = Depends(get_db)
) -> ItemOrganizacaoSemanal:
    item = get_or_404(db, ItemOrganizacaoSemanal, item_id, "Item semanal")
    for campo, valor in payload.model_dump(exclude_unset=True).items():
        setattr(item, campo, valor)
    db.commit()
    db.refresh(item)
    return item


@router.patch("/{item_id}/toggle", response_model=ItemSemanalOut)
def alternar_conclusao_item_semanal(
    item_id: int, db: Session = Depends(get_db)
) -> ItemOrganizacaoSemanal:
    item = get_or_404(db, ItemOrganizacaoSemanal, item_id, "Item semanal")
    item.concluido = not item.concluido
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_item_semanal(item_id: int, db: Session = Depends(get_db)) -> None:
    item = get_or_404(db, ItemOrganizacaoSemanal, item_id, "Item semanal")
    db.delete(item)
    db.commit()
