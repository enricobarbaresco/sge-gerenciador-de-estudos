from datetime import date, time
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.models.sge import DiaSemanaEnum


def _validar_texto_nao_vazio(valor: str | None) -> str | None:
    """Garante que textos obrigatórios não sejam compostos apenas por espaços."""
    if valor is None:
        return None
    limpo = valor.strip()
    if not limpo:
        raise ValueError("O campo não pode ser vazio ou conter apenas espaços.")
    return limpo


NomeObrigatorio = Annotated[str, Field(min_length=1, max_length=150)]


# ---------------------------------------------------------------------------
# Perfis
# ---------------------------------------------------------------------------
class PerfilBase(BaseModel):
    nome: NomeObrigatorio
    data_nascimento: date | None = None
    email: str | None = Field(default=None, max_length=150)

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, v: str) -> str:
        return _validar_texto_nao_vazio(v)  # type: ignore[return-value]


class PerfilCreate(PerfilBase):
    pass


class PerfilUpdate(BaseModel):
    nome: NomeObrigatorio | None = None
    data_nascimento: date | None = None
    email: str | None = Field(default=None, max_length=150)

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, v: str | None) -> str | None:
        return _validar_texto_nao_vazio(v)


class PerfilOut(PerfilBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


# ---------------------------------------------------------------------------
# Cursos
# ---------------------------------------------------------------------------
class CursoBase(BaseModel):
    nome: NomeObrigatorio
    descricao: str | None = None
    instituicao: str | None = Field(default=None, max_length=150)
    data_inicio: date | None = None
    data_termino: date | None = None

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, v: str) -> str:
        return _validar_texto_nao_vazio(v)  # type: ignore[return-value]

    @model_validator(mode="after")
    def validar_datas(self) -> "CursoBase":
        if self.data_inicio and self.data_termino and self.data_termino < self.data_inicio:
            raise ValueError("data_termino deve ser maior ou igual a data_inicio.")
        return self


class CursoCreate(CursoBase):
    perfil_id: int


class CursoUpdate(BaseModel):
    nome: NomeObrigatorio | None = None
    descricao: str | None = None
    instituicao: str | None = Field(default=None, max_length=150)
    data_inicio: date | None = None
    data_termino: date | None = None

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, v: str | None) -> str | None:
        return _validar_texto_nao_vazio(v)

    @model_validator(mode="after")
    def validar_datas(self) -> "CursoUpdate":
        if self.data_inicio and self.data_termino and self.data_termino < self.data_inicio:
            raise ValueError("data_termino deve ser maior ou igual a data_inicio.")
        return self


class CursoOut(CursoBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    perfil_id: int


class CursoProgressoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    curso_id: int
    perfil_id: int
    nome: str
    total_disciplinas: int
    progresso: float
    status: str


# ---------------------------------------------------------------------------
# Disciplinas
# ---------------------------------------------------------------------------
class DisciplinaBase(BaseModel):
    nome: NomeObrigatorio
    professor: str | None = Field(default=None, max_length=150)

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, v: str) -> str:
        return _validar_texto_nao_vazio(v)  # type: ignore[return-value]


class DisciplinaCreate(DisciplinaBase):
    curso_id: int


class DisciplinaUpdate(BaseModel):
    nome: NomeObrigatorio | None = None
    professor: str | None = Field(default=None, max_length=150)

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, v: str | None) -> str | None:
        return _validar_texto_nao_vazio(v)


class DisciplinaOut(DisciplinaBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    curso_id: int


class DisciplinaProgressoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    disciplina_id: int
    curso_id: int
    nome: str
    professor: str | None = None
    total_temas: int
    temas_concluidos: int
    progresso: float
    status: str


# ---------------------------------------------------------------------------
# Temas
# ---------------------------------------------------------------------------
class TemaBase(BaseModel):
    nome: NomeObrigatorio
    concluido: bool = False

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, v: str) -> str:
        return _validar_texto_nao_vazio(v)  # type: ignore[return-value]


class TemaCreate(TemaBase):
    disciplina_id: int


class TemaUpdate(BaseModel):
    nome: NomeObrigatorio | None = None
    concluido: bool | None = None

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, v: str | None) -> str | None:
        return _validar_texto_nao_vazio(v)


class TemaOut(TemaBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    disciplina_id: int


# ---------------------------------------------------------------------------
# Trabalhos
# ---------------------------------------------------------------------------
class TrabalhoBase(BaseModel):
    nome: NomeObrigatorio
    data_entrega: date
    descricao: str | None = None
    horario: time | None = None
    entregue: bool = False

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, v: str) -> str:
        return _validar_texto_nao_vazio(v)  # type: ignore[return-value]


class TrabalhoCreate(TrabalhoBase):
    disciplina_id: int
    tema_ids: list[int] = Field(default_factory=list)


class TrabalhoUpdate(BaseModel):
    nome: NomeObrigatorio | None = None
    data_entrega: date | None = None
    descricao: str | None = None
    horario: time | None = None
    entregue: bool | None = None
    tema_ids: list[int] | None = None

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, v: str | None) -> str | None:
        return _validar_texto_nao_vazio(v)


class TrabalhoOut(TrabalhoBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    disciplina_id: int
    temas: list[TemaOut] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# Provas
# ---------------------------------------------------------------------------
class ProvaBase(BaseModel):
    nome: NomeObrigatorio
    data_realizacao: date
    descricao: str | None = None
    horario: time | None = None
    concluida: bool = False

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, v: str) -> str:
        return _validar_texto_nao_vazio(v)  # type: ignore[return-value]


class ProvaCreate(ProvaBase):
    disciplina_id: int
    tema_ids: list[int] = Field(default_factory=list)


class ProvaUpdate(BaseModel):
    nome: NomeObrigatorio | None = None
    data_realizacao: date | None = None
    descricao: str | None = None
    horario: time | None = None
    concluida: bool | None = None
    tema_ids: list[int] | None = None

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, v: str | None) -> str | None:
        return _validar_texto_nao_vazio(v)


class ProvaOut(ProvaBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    disciplina_id: int
    temas: list[TemaOut] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# Organização Semanal
# ---------------------------------------------------------------------------
class ItemSemanalBase(BaseModel):
    titulo: NomeObrigatorio
    dia_semana: DiaSemanaEnum
    horario: time | None = None
    observacoes: str | None = None
    concluido: bool = False

    @field_validator("titulo")
    @classmethod
    def validar_titulo(cls, v: str) -> str:
        return _validar_texto_nao_vazio(v)  # type: ignore[return-value]


class ItemSemanalCreate(ItemSemanalBase):
    perfil_id: int


class ItemSemanalUpdate(BaseModel):
    titulo: NomeObrigatorio | None = None
    dia_semana: DiaSemanaEnum | None = None
    horario: time | None = None
    observacoes: str | None = None
    concluido: bool | None = None

    @field_validator("titulo")
    @classmethod
    def validar_titulo(cls, v: str | None) -> str | None:
        return _validar_texto_nao_vazio(v)


class ItemSemanalOut(ItemSemanalBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    perfil_id: int
