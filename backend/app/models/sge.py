from datetime import date, time
from decimal import Decimal
import enum

from sqlalchemy import (
    Boolean,
    Column,
    Date,
    Enum,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Table,
    Text,
    Time,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class DiaSemanaEnum(str, enum.Enum):
    """Dias da semana aceitos pelo ENUM da tabela itens_organizacao_semanal."""

    SEGUNDA = "Segunda"
    TERCA = "Terça"
    QUARTA = "Quarta"
    QUINTA = "Quinta"
    SEXTA = "Sexta"
    SABADO = "Sábado"
    DOMINGO = "Domingo"


# Tabelas associativas N:N entre Trabalhos/Provas e Temas
trabalho_tema = Table(
    "trabalho_tema",
    Base.metadata,
    Column("trabalho_id", Integer, ForeignKey("trabalhos.id", ondelete="CASCADE"), primary_key=True),
    Column("tema_id", Integer, ForeignKey("temas.id", ondelete="CASCADE"), primary_key=True),
)

prova_tema = Table(
    "prova_tema",
    Base.metadata,
    Column("prova_id", Integer, ForeignKey("provas.id", ondelete="CASCADE"), primary_key=True),
    Column("tema_id", Integer, ForeignKey("temas.id", ondelete="CASCADE"), primary_key=True),
)


class Perfil(Base):
    """Representa um estudante/perfil no sistema."""

    __tablename__ = "perfis"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    nome: Mapped[str] = mapped_column(String(150), nullable=False)
    data_nascimento: Mapped[date | None] = mapped_column(Date, nullable=True)
    email: Mapped[str] = mapped_column(String(150), nullable=False, unique=True)
    senha_hash: Mapped[str] = mapped_column(String(255), nullable=False)

    cursos: Mapped[list["Curso"]] = relationship(
        back_populates="perfil", cascade="all, delete-orphan", passive_deletes=True
    )
    itens_semanais: Mapped[list["ItemOrganizacaoSemanal"]] = relationship(
        back_populates="perfil", cascade="all, delete-orphan", passive_deletes=True
    )


class Curso(Base):
    """Representa um curso vinculado a um perfil."""

    __tablename__ = "cursos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    perfil_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("perfis.id", ondelete="CASCADE"), nullable=False
    )
    nome: Mapped[str] = mapped_column(String(150), nullable=False)
    descricao: Mapped[str | None] = mapped_column(Text, nullable=True)
    instituicao: Mapped[str | None] = mapped_column(String(150), nullable=True)
    data_inicio: Mapped[date | None] = mapped_column(Date, nullable=True)
    data_termino: Mapped[date | None] = mapped_column(Date, nullable=True)

    perfil: Mapped["Perfil"] = relationship(back_populates="cursos")
    disciplinas: Mapped[list["Disciplina"]] = relationship(
        back_populates="curso", cascade="all, delete-orphan", passive_deletes=True
    )


class Disciplina(Base):
    """Representa uma disciplina pertencente a um curso."""

    __tablename__ = "disciplinas"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    curso_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("cursos.id", ondelete="CASCADE"), nullable=False
    )
    nome: Mapped[str] = mapped_column(String(150), nullable=False)
    professor: Mapped[str | None] = mapped_column(String(150), nullable=True)

    curso: Mapped["Curso"] = relationship(back_populates="disciplinas")
    temas: Mapped[list["Tema"]] = relationship(
        back_populates="disciplina", cascade="all, delete-orphan", passive_deletes=True
    )
    trabalhos: Mapped[list["Trabalho"]] = relationship(
        back_populates="disciplina", cascade="all, delete-orphan", passive_deletes=True
    )
    provas: Mapped[list["Prova"]] = relationship(
        back_populates="disciplina", cascade="all, delete-orphan", passive_deletes=True
    )


class Tema(Base):
    """Representa um tópico de estudo de uma disciplina."""

    __tablename__ = "temas"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    disciplina_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("disciplinas.id", ondelete="CASCADE"), nullable=False
    )
    nome: Mapped[str] = mapped_column(String(150), nullable=False)
    concluido: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    disciplina: Mapped["Disciplina"] = relationship(back_populates="temas")
    trabalhos: Mapped[list["Trabalho"]] = relationship(
        secondary=trabalho_tema, back_populates="temas"
    )
    provas: Mapped[list["Prova"]] = relationship(
        secondary=prova_tema, back_populates="temas"
    )


class Trabalho(Base):
    """Representa uma entrega/trabalho acadêmico de uma disciplina."""

    __tablename__ = "trabalhos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    disciplina_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("disciplinas.id", ondelete="CASCADE"), nullable=False
    )
    nome: Mapped[str] = mapped_column(String(150), nullable=False)
    data_entrega: Mapped[date] = mapped_column(Date, nullable=False)
    descricao: Mapped[str | None] = mapped_column(Text, nullable=True)
    horario: Mapped[time | None] = mapped_column(Time, nullable=True)
    entregue: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    disciplina: Mapped["Disciplina"] = relationship(back_populates="trabalhos")
    temas: Mapped[list["Tema"]] = relationship(
        secondary=trabalho_tema, back_populates="trabalhos"
    )


class Prova(Base):
    """Representa uma avaliação/prova de uma disciplina."""

    __tablename__ = "provas"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    disciplina_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("disciplinas.id", ondelete="CASCADE"), nullable=False
    )
    nome: Mapped[str] = mapped_column(String(150), nullable=False)
    data_realizacao: Mapped[date] = mapped_column(Date, nullable=False)
    descricao: Mapped[str | None] = mapped_column(Text, nullable=True)
    horario: Mapped[time | None] = mapped_column(Time, nullable=True)
    concluida: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    disciplina: Mapped["Disciplina"] = relationship(back_populates="provas")
    temas: Mapped[list["Tema"]] = relationship(
        secondary=prova_tema, back_populates="provas"
    )


class ItemOrganizacaoSemanal(Base):
    """Representa uma tarefa ou compromisso na grade semanal do perfil."""

    __tablename__ = "itens_organizacao_semanal"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    perfil_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("perfis.id", ondelete="CASCADE"), nullable=False
    )
    titulo: Mapped[str] = mapped_column(String(150), nullable=False)
    dia_semana: Mapped[DiaSemanaEnum] = mapped_column(
        Enum(DiaSemanaEnum, values_callable=lambda obj: [e.value for e in obj]),
        nullable=False,
    )
    horario: Mapped[time | None] = mapped_column(Time, nullable=True)
    observacoes: Mapped[str | None] = mapped_column(Text, nullable=True)
    concluido: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    perfil: Mapped["Perfil"] = relationship(back_populates="itens_semanais")


class VwProgressoCurso(Base):
    """Mapeamento somente-leitura da view vw_progresso_curso."""

    __tablename__ = "vw_progresso_curso"

    curso_id: Mapped[int] = mapped_column(Integer, primary_key=True)
    perfil_id: Mapped[int] = mapped_column(Integer)
    nome: Mapped[str] = mapped_column(String(150))
    total_disciplinas: Mapped[int] = mapped_column(Integer)
    progresso: Mapped[Decimal] = mapped_column(Numeric(31, 2))
    status: Mapped[str] = mapped_column(String(30))


class VwProgressoDisciplina(Base):
    """Mapeamento somente-leitura da view vw_progresso_disciplina."""

    __tablename__ = "vw_progresso_disciplina"

    disciplina_id: Mapped[int] = mapped_column(Integer, primary_key=True)
    curso_id: Mapped[int] = mapped_column(Integer)
    nome: Mapped[str] = mapped_column(String(150))
    professor: Mapped[str | None] = mapped_column(String(150), nullable=True)
    total_temas: Mapped[int] = mapped_column(Integer)
    temas_concluidos: Mapped[int] = mapped_column(Integer)
    progresso: Mapped[Decimal] = mapped_column(Numeric(31, 2))
    status: Mapped[str] = mapped_column(String(30))
