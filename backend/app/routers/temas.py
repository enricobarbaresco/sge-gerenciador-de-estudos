from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Disciplina, Tema
from app.routers.helpers import get_or_404
from app.schemas import TemaCreate, TemaOut, TemaUpdate

router = APIRouter(prefix="/temas", tags=["Temas"])


@router.get("/", response_model=list[TemaOut])
def listar_temas(
    disciplina_id: int | None = Query(default=None),
    concluido: bool | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[Tema]:
    query = db.query(Tema)
    if disciplina_id is not None:
        query = query.filter(Tema.disciplina_id == disciplina_id)
    if concluido is not None:
        query = query.filter(Tema.concluido == concluido)
    return query.order_by(Tema.id).all()


@router.post("/", response_model=TemaOut, status_code=status.HTTP_201_CREATED)
def criar_tema(payload: TemaCreate, db: Session = Depends(get_db)) -> Tema:
    get_or_404(db, Disciplina, payload.disciplina_id, "Disciplina")
    tema = Tema(**payload.model_dump())
    db.add(tema)
    db.commit()
    db.refresh(tema)
    return tema


@router.get("/{tema_id}", response_model=TemaOut)
def obter_tema(tema_id: int, db: Session = Depends(get_db)) -> Tema:
    return get_or_404(db, Tema, tema_id, "Tema")


@router.patch("/{tema_id}", response_model=TemaOut)
def atualizar_tema(
    tema_id: int, payload: TemaUpdate, db: Session = Depends(get_db)
) -> Tema:
    tema = get_or_404(db, Tema, tema_id, "Tema")
    for campo, valor in payload.model_dump(exclude_unset=True).items():
        setattr(tema, campo, valor)
    db.commit()
    db.refresh(tema)
    return tema


@router.patch("/{tema_id}/toggle", response_model=TemaOut)
def alternar_conclusao_tema(tema_id: int, db: Session = Depends(get_db)) -> Tema:
    tema = get_or_404(db, Tema, tema_id, "Tema")
    tema.concluido = not tema.concluido
    db.commit()
    db.refresh(tema)
    return tema


@router.delete("/{tema_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_tema(tema_id: int, db: Session = Depends(get_db)) -> None:
    tema = get_or_404(db, Tema, tema_id, "Tema")
    db.delete(tema)
    db.commit()
