from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models import Perfil
from app.schemas import PerfilOut, PerfilUpdate

router = APIRouter(prefix="/perfis", tags=["Perfis"])


@router.get("/me", response_model=PerfilOut)
def obter_meu_perfil(current_user: Perfil = Depends(get_current_user)) -> Perfil:
    return current_user


@router.patch("/me", response_model=PerfilOut)
def atualizar_meu_perfil(
    payload: PerfilUpdate,
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Perfil:
    dados = payload.model_dump(exclude_unset=True)
    if "email" in dados and dados["email"] != current_user.email:
        existente = db.query(Perfil).filter(Perfil.email == dados["email"]).first()
        if existente is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Este e-mail já está em uso por outra conta.",
            )
    for campo, valor in dados.items():
        setattr(current_user, campo, valor)
    db.commit()
    db.refresh(current_user)
    return current_user


@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
def deletar_meu_perfil(
    current_user: Perfil = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    db.delete(current_user)
    db.commit()
