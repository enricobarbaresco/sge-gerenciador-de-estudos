from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models import DiaSemanaEnum, ItemOrganizacaoSemanal, Perfil
from app.routers.helpers import get_owned_item_semanal
from app.schemas import ItemSemanalCreate, ItemSemanalOut, ItemSemanalUpdate

router = APIRouter(prefix="/itens-semanais", tags=["Organização Semanal"])


@router.get("/", response_model=list[ItemSemanalOut])
def listar_itens_semanais(
    dia_semana: DiaSemanaEnum | None = Query(default=None),
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[ItemOrganizacaoSemanal]:
    query = db.query(ItemOrganizacaoSemanal).filter(
        ItemOrganizacaoSemanal.perfil_id == current_user.id
    )
    if dia_semana is not None:
        query = query.filter(ItemOrganizacaoSemanal.dia_semana == dia_semana)
    return query.order_by(
        ItemOrganizacaoSemanal.dia_semana, ItemOrganizacaoSemanal.horario
    ).all()


@router.post("/", response_model=ItemSemanalOut, status_code=status.HTTP_201_CREATED)
def criar_item_semanal(
    payload: ItemSemanalCreate,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ItemOrganizacaoSemanal:
    item = ItemOrganizacaoSemanal(**payload.model_dump(), perfil_id=current_user.id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.get("/{item_id}", response_model=ItemSemanalOut)
def obter_item_semanal(
    item_id: int,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ItemOrganizacaoSemanal:
    return get_owned_item_semanal(db, item_id, current_user.id)


@router.patch("/{item_id}", response_model=ItemSemanalOut)
def atualizar_item_semanal(
    item_id: int,
    payload: ItemSemanalUpdate,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ItemOrganizacaoSemanal:
    item = get_owned_item_semanal(db, item_id, current_user.id)
    for campo, valor in payload.model_dump(exclude_unset=True).items():
        setattr(item, campo, valor)
    db.commit()
    db.refresh(item)
    return item


@router.patch("/{item_id}/toggle", response_model=ItemSemanalOut)
def alternar_conclusao_item_semanal(
    item_id: int,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ItemOrganizacaoSemanal:
    item = get_owned_item_semanal(db, item_id, current_user.id)
    item.concluido = not item.concluido
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_item_semanal(
    item_id: int,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    item = get_owned_item_semanal(db, item_id, current_user.id)
    db.delete(item)
    db.commit()
