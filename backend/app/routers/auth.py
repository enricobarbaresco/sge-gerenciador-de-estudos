from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.models import Perfil
from app.schemas import CadastroRequest, LoginRequest, PerfilOut, TokenResponse

router = APIRouter(prefix="/auth", tags=["Autenticação"])


@router.post(
    "/cadastro",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
)
def cadastrar(payload: CadastroRequest, db: Session = Depends(get_db)) -> TokenResponse:
    """Cria uma nova conta de estudante com senha hash bcrypt e retorna o JWT."""
    existente = db.query(Perfil).filter(Perfil.email == payload.email).first()
    if existente is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Já existe uma conta cadastrada com este e-mail.",
        )

    perfil = Perfil(
        nome=payload.nome,
        email=payload.email,
        data_nascimento=payload.data_nascimento,
        senha_hash=hash_password(payload.senha),
    )
    db.add(perfil)
    db.commit()
    db.refresh(perfil)

    token = create_access_token(perfil.id, perfil.email)
    return TokenResponse(access_token=token, perfil=PerfilOut.model_validate(perfil))


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    """Autentica um estudante por e-mail e senha e retorna o token JWT."""
    perfil = db.query(Perfil).filter(Perfil.email == payload.email).first()
    if perfil is None or not verify_password(payload.senha, perfil.senha_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="E-mail ou senha inválidos.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = create_access_token(perfil.id, perfil.email)
    return TokenResponse(access_token=token, perfil=PerfilOut.model_validate(perfil))


@router.get("/me", response_model=PerfilOut)
def obter_usuario_atual(current_user: Perfil = Depends(get_current_user)) -> Perfil:
    """Retorna os dados do perfil autenticado."""
    return current_user
