'use client';

import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Plus, Trash2 } from "lucide-react";

import { ProgressRing, ThemeItemRow } from "@/components/motion";
import { AppShell } from "@/components/ui/AppShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { sgeApi } from "@/lib/api";
import type {
  DisciplinaProgresso,
  Prova,
  Tema,
  Trabalho,
} from "@/types/sge";

type AbaAtiva = "temas" | "trabalhos" | "provas";

export default function DisciplinaDetalhePage() {
  const params = useParams<{ id: string }>();
  const disciplinaId = Number(params.id);

  const [disciplina, setDisciplina] = useState<DisciplinaProgresso | null>(
    null
  );
  const [temas, setTemas] = useState<Tema[]>([]);
  const [trabalhos, setTrabalhos] = useState<Trabalho[]>([]);
  const [provas, setProvas] = useState<Prova[]>([]);
  const [aba, setAba] = useState<AbaAtiva>("temas");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  // Form Tema
  const [novoTema, setNovoTema] = useState("");

  // Form Trabalho
  const [trabNome, setTrabNome] = useState("");
  const [trabData, setTrabData] = useState("");
  const [trabHorario, setTrabHorario] = useState("");
  const [trabTemas, setTrabTemas] = useState<number[]>([]);

  // Form Prova
  const [provaNome, setProvaNome] = useState("");
  const [provaData, setProvaData] = useState("");
  const [provaHorario, setProvaHorario] = useState("");
  const [provaTemas, setProvaTemas] = useState<number[]>([]);

  const carregar = useCallback(async () => {
    try {
      const [discData, temasData, trabData, provasData] = await Promise.all([
        sgeApi.obterProgressoDisciplina(disciplinaId),
        sgeApi.listarTemas(disciplinaId),
        sgeApi.listarTrabalhos(disciplinaId),
        sgeApi.listarProvas(disciplinaId),
      ]);
      setDisciplina(discData);
      setTemas(temasData);
      setTrabalhos(trabData);
      setProvas(provasData);
      setErro(null);
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : "Erro ao carregar disciplina."
      );
    } finally {
      setCarregando(false);
    }
  }, [disciplinaId]);

  useEffect(() => {
    if (!Number.isNaN(disciplinaId)) carregar();
  }, [disciplinaId, carregar]);

  async function handleCriarTema(e: FormEvent) {
    e.preventDefault();
    if (!novoTema.trim()) return;
    await sgeApi.criarTema({
      disciplina_id: disciplinaId,
      nome: novoTema.trim(),
    });
    setNovoTema("");
    await carregar();
  }

  async function handleToggleTema(temaId: number) {
    await sgeApi.alternarTema(temaId);
    await carregar();
  }

  async function handleDeletarTema(temaId: number) {
    await sgeApi.deletarTema(temaId);
    await carregar();
  }

  async function handleCriarTrabalho(e: FormEvent) {
    e.preventDefault();
    if (!trabNome.trim() || !trabData) return;
    await sgeApi.criarTrabalho({
      disciplina_id: disciplinaId,
      nome: trabNome.trim(),
      data_entrega: trabData,
      horario: trabHorario ? `${trabHorario}:00` : null,
      tema_ids: trabTemas,
    });
    setTrabNome("");
    setTrabData("");
    setTrabHorario("");
    setTrabTemas([]);
    await carregar();
  }

  async function handleToggleTrabalho(t: Trabalho) {
    await sgeApi.atualizarTrabalho(t.id, { entregue: !t.entregue });
    await carregar();
  }

  async function handleCriarProva(e: FormEvent) {
    e.preventDefault();
    if (!provaNome.trim() || !provaData) return;
    await sgeApi.criarProva({
      disciplina_id: disciplinaId,
      nome: provaNome.trim(),
      data_realizacao: provaData,
      horario: provaHorario ? `${provaHorario}:00` : null,
      tema_ids: provaTemas,
    });
    setProvaNome("");
    setProvaData("");
    setProvaHorario("");
    setProvaTemas([]);
    await carregar();
  }

  async function handleToggleProva(p: Prova) {
    await sgeApi.atualizarProva(p.id, { concluida: !p.concluida });
    await carregar();
  }

  function alternarSelecaoTema(
    lista: number[],
    setter: (v: number[]) => void,
    temaId: number
  ) {
    setter(
      lista.includes(temaId)
        ? lista.filter((id) => id !== temaId)
        : [...lista, temaId]
    );
  }

  const progressoNum = Number(disciplina?.progresso ?? 0);

  return (
    <AppShell apiOnline={!erro}>
      <div className="mx-auto max-w-5xl space-y-6">
        {disciplina && (
          <Link
            href={`/cursos/${disciplina.curso_id}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-status-neutral hover:text-canvas-light"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar para o Curso
          </Link>
        )}

        {carregando ? (
          <p className="text-sm text-status-neutral">
            Carregando disciplina...
          </p>
        ) : erro || !disciplina ? (
          <div className="rounded-sge-card border border-status-danger/40 bg-status-danger/10 p-4 text-sm">
            {erro ?? "Disciplina não encontrada."}
          </div>
        ) : (
          <>
            {/* Cabeçalho da Disciplina */}
            <header className="flex flex-wrap items-center justify-between gap-4 rounded-sge-card border border-border-subtle bg-surface-elevated p-6">
              <div className="flex-1 space-y-2">
                <h1 className="text-2xl font-bold tracking-tight">
                  {disciplina.nome}
                </h1>
                <p className="text-xs text-status-neutral">
                  {disciplina.professor
                    ? `Prof. ${disciplina.professor}`
                    : "Professor não informado"}{" "}
                  • {disciplina.temas_concluidos}/{disciplina.total_temas} temas
                  concluídos
                </p>
                <div className="flex items-center gap-3 pt-1">
                  <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-surface-subtle">
                    <div
                      className={`h-full transition-all duration-300 ${
                        progressoNum >= 100
                          ? "bg-status-success"
                          : "bg-primary-indigo"
                      }`}
                      style={{ width: `${Math.min(progressoNum, 100)}%` }}
                    />
                  </div>
                  <StatusBadge status={disciplina.status} />
                </div>
              </div>
              <ProgressRing progress={progressoNum} size={76} />
            </header>

            {/* Abas */}
            <div className="flex gap-2 border-b border-border-subtle pb-3">
              <button
                onClick={() => setAba("temas")}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                  aba === "temas"
                    ? "bg-primary-indigo text-white"
                    : "bg-surface-elevated text-status-neutral hover:text-canvas-light"
                }`}
              >
                Temas Programáticos ({temas.length})
              </button>
              <button
                onClick={() => setAba("trabalhos")}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                  aba === "trabalhos"
                    ? "bg-primary-indigo text-white"
                    : "bg-surface-elevated text-status-neutral hover:text-canvas-light"
                }`}
              >
                Trabalhos ({trabalhos.length})
              </button>
              <button
                onClick={() => setAba("provas")}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                  aba === "provas"
                    ? "bg-primary-indigo text-white"
                    : "bg-surface-elevated text-status-neutral hover:text-canvas-light"
                }`}
              >
                Provas ({provas.length})
              </button>
            </div>

            {/* Aba: Temas */}
            {aba === "temas" && (
              <section className="space-y-4">
                <form onSubmit={handleCriarTema} className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Adicionar novo tema de estudo..."
                    value={novoTema}
                    onChange={(e) => setNovoTema(e.target.value)}
                    className="flex-1 rounded-xl border border-border-subtle bg-surface-elevated px-4 py-2.5 text-sm outline-none focus:border-border-focused"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary-indigo px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-indigo/90"
                  >
                    <Plus className="h-4 w-4" />
                    Adicionar
                  </button>
                </form>

                <div className="space-y-2.5">
                  {temas.length === 0 ? (
                    <p className="text-sm text-status-neutral">
                      Nenhum tema cadastrado nesta disciplina.
                    </p>
                  ) : (
                    temas.map((tema) => {
                      const trabCount = trabalhos.filter((tr) =>
                        tr.temas.some((x) => x.id === tema.id)
                      ).length;
                      const provCount = provas.filter((pr) =>
                        pr.temas.some((x) => x.id === tema.id)
                      ).length;

                      return (
                        <div key={tema.id} className="flex items-center gap-2">
                          <div className="flex-1">
                            <ThemeItemRow
                              id={tema.id}
                              nome={tema.nome}
                              concluido={tema.concluido}
                              onToggle={handleToggleTema}
                              trabalhoCount={trabCount}
                              provaCount={provCount}
                            />
                          </div>
                          <button
                            onClick={() => handleDeletarTema(tema.id)}
                            className="rounded-xl border border-border-subtle bg-surface-elevated p-3 text-status-neutral transition hover:border-status-danger/40 hover:text-status-danger"
                            title="Excluir tema"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            )}

            {/* Aba: Trabalhos */}
            {aba === "trabalhos" && (
              <section className="space-y-5">
                <form
                  onSubmit={handleCriarTrabalho}
                  className="space-y-3 rounded-sge-card border border-border-subtle bg-surface-elevated p-5"
                >
                  <div className="grid gap-3 sm:grid-cols-4">
                    <input
                      type="text"
                      required
                      placeholder="Nome do trabalho *"
                      value={trabNome}
                      onChange={(e) => setTrabNome(e.target.value)}
                      className="sm:col-span-2 rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
                    />
                    <input
                      type="date"
                      required
                      value={trabData}
                      onChange={(e) => setTrabData(e.target.value)}
                      className="rounded-xl border border-border-subtle bg-canvas-dark px-3 py-2.5 text-sm outline-none focus:border-border-focused"
                    />
                    <div className="flex gap-2">
                      <input
                        type="time"
                        value={trabHorario}
                        onChange={(e) => setTrabHorario(e.target.value)}
                        className="flex-1 rounded-xl border border-border-subtle bg-canvas-dark px-2.5 py-2.5 text-sm outline-none focus:border-border-focused"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-primary-indigo px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-indigo/90"
                      >
                        Criar
                      </button>
                    </div>
                  </div>
                  {temas.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-status-neutral">
                        Temas vinculados:
                      </span>
                      {temas.map((t) => (
                        <button
                          type="button"
                          key={t.id}
                          onClick={() =>
                            alternarSelecaoTema(trabTemas, setTrabTemas, t.id)
                          }
                          className={`rounded-full border px-2.5 py-1 transition ${
                            trabTemas.includes(t.id)
                              ? "border-primary-indigo bg-primary-indigo/20 text-canvas-light"
                              : "border-border-subtle text-status-neutral"
                          }`}
                        >
                          {t.nome}
                        </button>
                      ))}
                    </div>
                  )}
                </form>

                <div className="space-y-3">
                  {trabalhos.map((t) => (
                    <div
                      key={t.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-sge-card border border-border-subtle bg-surface-elevated p-4"
                    >
                      <div>
                        <p
                          className={`font-semibold ${
                            t.entregue
                              ? "line-through text-status-neutral"
                              : ""
                          }`}
                        >
                          {t.nome}
                        </p>
                        <p className="mt-0.5 text-xs text-status-neutral">
                          Entrega: {t.data_entrega}
                          {t.horario ? ` às ${t.horario.slice(0, 5)}` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleTrabalho(t)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                            t.entregue
                              ? "bg-status-success/15 text-status-success"
                              : "bg-surface-subtle text-canvas-light"
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {t.entregue ? "Entregue" : "Marcar entregue"}
                        </button>
                        <button
                          onClick={async () => {
                            await sgeApi.deletarTrabalho(t.id);
                            await carregar();
                          }}
                          className="rounded-lg p-1.5 text-status-neutral hover:text-status-danger"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Aba: Provas */}
            {aba === "provas" && (
              <section className="space-y-5">
                <form
                  onSubmit={handleCriarProva}
                  className="space-y-3 rounded-sge-card border border-border-subtle bg-surface-elevated p-5"
                >
                  <div className="grid gap-3 sm:grid-cols-4">
                    <input
                      type="text"
                      required
                      placeholder="Nome da prova *"
                      value={provaNome}
                      onChange={(e) => setProvaNome(e.target.value)}
                      className="sm:col-span-2 rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
                    />
                    <input
                      type="date"
                      required
                      value={provaData}
                      onChange={(e) => setProvaData(e.target.value)}
                      className="rounded-xl border border-border-subtle bg-canvas-dark px-3 py-2.5 text-sm outline-none focus:border-border-focused"
                    />
                    <div className="flex gap-2">
                      <input
                        type="time"
                        value={provaHorario}
                        onChange={(e) => setProvaHorario(e.target.value)}
                        className="flex-1 rounded-xl border border-border-subtle bg-canvas-dark px-2.5 py-2.5 text-sm outline-none focus:border-border-focused"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-primary-indigo px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-indigo/90"
                      >
                        Criar
                      </button>
                    </div>
                  </div>
                  {temas.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-status-neutral">
                        Conteúdo da prova:
                      </span>
                      {temas.map((t) => (
                        <button
                          type="button"
                          key={t.id}
                          onClick={() =>
                            alternarSelecaoTema(provaTemas, setProvaTemas, t.id)
                          }
                          className={`rounded-full border px-2.5 py-1 transition ${
                            provaTemas.includes(t.id)
                              ? "border-status-danger bg-status-danger/20 text-canvas-light"
                              : "border-border-subtle text-status-neutral"
                          }`}
                        >
                          {t.nome}
                        </button>
                      ))}
                    </div>
                  )}
                </form>

                <div className="space-y-3">
                  {provas.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-sge-card border border-l-4 border-border-subtle border-l-status-danger bg-surface-elevated p-4"
                    >
                      <div>
                        <p
                          className={`font-semibold ${
                            p.concluida
                              ? "line-through text-status-neutral"
                              : ""
                          }`}
                        >
                          {p.nome}
                        </p>
                        <p className="mt-0.5 text-xs text-status-neutral">
                          Data: {p.data_realizacao}
                          {p.horario ? ` às ${p.horario.slice(0, 5)}` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleProva(p)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                            p.concluida
                              ? "bg-status-success/15 text-status-success"
                              : "bg-surface-subtle text-canvas-light"
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {p.concluida ? "Concluída" : "Marcar concluída"}
                        </button>
                        <button
                          onClick={async () => {
                            await sgeApi.deletarProva(p.id);
                            await carregar();
                          }}
                          className="rounded-lg p-1.5 text-status-neutral hover:text-status-danger"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
