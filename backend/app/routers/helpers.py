from typing import TypeVar

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import Base
from app.models import (
    Curso,
    Disciplina,
    ItemOrganizacaoSemanal,
    Prova,
    Tema,
    Trabalho,
)

ModelT = TypeVar("ModelT", bound=Base)


def get_or_404(db: Session, model: type[ModelT], obj_id: int, label: str) -> ModelT:
    """Busca um registro por ID ou retorna HTTP 404 caso não exista."""
    obj = db.get(model, obj_id)
    if obj is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{label} com id={obj_id} não encontrado(a).",
        )
    return obj


def get_owned_curso(db: Session, curso_id: int, perfil_id: int) -> Curso:
    """Retorna o curso apenas se pertencer ao usuário autenticado."""
    curso = (
        db.query(Curso)
        .filter(Curso.id == curso_id, Curso.perfil_id == perfil_id)
        .first()
    )
    if curso is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Curso com id={curso_id} não encontrado.",
        )
    return curso


def get_owned_disciplina(
    db: Session, disciplina_id: int, perfil_id: int
) -> Disciplina:
    """Retorna a disciplina apenas se pertencer a um curso do usuário autenticado."""
    disciplina = (
        db.query(Disciplina)
        .join(Curso, Disciplina.curso_id == Curso.id)
        .filter(Disciplina.id == disciplina_id, Curso.perfil_id == perfil_id)
        .first()
    )
    if disciplina is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Disciplina com id={disciplina_id} não encontrada.",
        )
    return disciplina


def get_owned_tema(db: Session, tema_id: int, perfil_id: int) -> Tema:
    """Retorna o tema apenas se pertencer ao usuário autenticado."""
    tema = (
        db.query(Tema)
        .join(Disciplina, Tema.disciplina_id == Disciplina.id)
        .join(Curso, Disciplina.curso_id == Curso.id)
        .filter(Tema.id == tema_id, Curso.perfil_id == perfil_id)
        .first()
    )
    if tema is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Tema com id={tema_id} não encontrado.",
        )
    return tema


def get_owned_trabalho(db: Session, trabalho_id: int, perfil_id: int) -> Trabalho:
    """Retorna o trabalho apenas se pertencer ao usuário autenticado."""
    trabalho = (
        db.query(Trabalho)
        .join(Disciplina, Trabalho.disciplina_id == Disciplina.id)
        .join(Curso, Disciplina.curso_id == Curso.id)
        .filter(Trabalho.id == trabalho_id, Curso.perfil_id == perfil_id)
        .first()
    )
    if trabalho is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Trabalho com id={trabalho_id} não encontrado.",
        )
    return trabalho


def get_owned_prova(db: Session, prova_id: int, perfil_id: int) -> Prova:
    """Retorna a prova apenas se pertencer ao usuário autenticado."""
    prova = (
        db.query(Prova)
        .join(Disciplina, Prova.disciplina_id == Disciplina.id)
        .join(Curso, Disciplina.curso_id == Curso.id)
        .filter(Prova.id == prova_id, Curso.perfil_id == perfil_id)
        .first()
    )
    if prova is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Prova com id={prova_id} não encontrada.",
        )
    return prova


def get_owned_item_semanal(
    db: Session, item_id: int, perfil_id: int
) -> ItemOrganizacaoSemanal:
    """Retorna o item semanal apenas se pertencer ao usuário autenticado."""
    item = (
        db.query(ItemOrganizacaoSemanal)
        .filter(
            ItemOrganizacaoSemanal.id == item_id,
            ItemOrganizacaoSemanal.perfil_id == perfil_id,
        )
        .first()
    )
    if item is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Item semanal com id={item_id} não encontrado.",
        )
    return item


def resolve_temas_da_disciplina(
    db: Session, disciplina_id: int, tema_ids: list[int]
) -> list[Tema]:
    """Valida que todos os tema_ids existem e pertencem à mesma disciplina."""
    if not tema_ids:
        return []
    ids_unicos = list(dict.fromkeys(tema_ids))
    temas = db.query(Tema).filter(Tema.id.in_(ids_unicos)).all()
    if len(temas) != len(ids_unicos):
        encontrados = {t.id for t in temas}
        faltantes = [tid for tid in ids_unicos if tid not in encontrados]
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Temas não encontrados: {faltantes}.",
        )
    invalidos = [t.id for t in temas if t.disciplina_id != disciplina_id]
    if invalidos:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Os temas {invalidos} não pertencem à disciplina_id={disciplina_id}."
            ),
        )
    return temas
