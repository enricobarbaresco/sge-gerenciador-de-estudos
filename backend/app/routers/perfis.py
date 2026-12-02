from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Perfil
from app.routers.helpers import get_or_404
from app.schemas import PerfilCreate, PerfilOut, PerfilUpdate

router = APIRouter(prefix="/perfis", tags=["Perfis"])


@router.get("/", response_model=list[PerfilOut])
def listar_perfis(db: Session = Depends(get_db)) -> list[Perfil]:
    return db.query(Perfil).order_by(Perfil.id).all()


@router.post("/", response_model=PerfilOut, status_code=status.HTTP_201_CREATED)
def criar_perfil(payload: PerfilCreate, db: Session = Depends(get_db)) -> Perfil:
    perfil = Perfil(**payload.model_dump())
    db.add(perfil)
    db.commit()
    db.refresh(perfil)
    return perfil


@router.get("/{perfil_id}", response_model=PerfilOut)
def obter_perfil(perfil_id: int, db: Session = Depends(get_db)) -> Perfil:
    return get_or_404(db, Perfil, perfil_id, "Perfil")


@router.patch("/{perfil_id}", response_model=PerfilOut)
def atualizar_perfil(
    perfil_id: int, payload: PerfilUpdate, db: Session = Depends(get_db)
) -> Perfil:
    perfil = get_or_404(db, Perfil, perfil_id, "Perfil")
    for campo, valor in payload.model_dump(exclude_unset=True).items():
        setattr(perfil, campo, valor)
    db.commit()
    db.refresh(perfil)
    return perfil


@router.delete("/{perfil_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_perfil(perfil_id: int, db: Session = Depends(get_db)) -> None:
    perfil = get_or_404(db, Perfil, perfil_id, "Perfil")
    db.delete(perfil)
    db.commit()
