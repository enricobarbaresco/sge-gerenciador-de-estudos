'use client';

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ArrowRight, Plus, Trash2 } from "lucide-react";

import { CascadeDeleteModal, ProgressRing } from "@/components/motion";
import { AppShell } from "@/components/ui/AppShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { sgeApi } from "@/lib/api";
import type { CursoProgresso, Perfil } from "@/types/sge";

export default function CursosPage() {
  const [cursos, setCursos] = useState<CursoProgresso[]>([]);
  const [perfis, setPerfis] = useState<Perfil[]>([]);
  const [perfilId, setPerfilId] = useState<number | "">("");
  const [nome, setNome] = useState("");
  const [instituicao, setInstituicao] = useState("");
  const [dataInicio, setDataInicio] = useState("");
  const [dataTermino, setDataTermino] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [alvoExclusao, setAlvoExclusao] = useState<{
    curso: CursoProgresso;
    disciplinas: number;
    temas: number;
    trabalhos: number;
    provas: number;
  } | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  async function carregar() {
    try {
      const [cursosData, perfisData] = await Promise.all([
        sgeApi.listarProgressoCursos(),
        sgeApi.listarPerfis(),
      ]);
      setCursos(cursosData);
      setPerfis(perfisData);
      if (perfisData.length > 0 && perfilId === "") {
        setPerfilId(perfisData[0].id);
      }
      setErro(null);
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : "Erro ao carregar cursos."
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function handleCriarCurso(e: FormEvent) {
    e.preventDefault();
    if (!nome.trim() || perfilId === "") return;
    setSalvando(true);
    try {
      await sgeApi.criarCurso({
        perfil_id: Number(perfilId),
        nome: nome.trim(),
        instituicao: instituicao.trim() || null,
        data_inicio: dataInicio || null,
        data_termino: dataTermino || null,
      });
      setNome("");
      setInstituicao("");
      setDataInicio("");
      setDataTermino("");
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro ao criar curso.");
    } finally {
      setSalvando(false);
    }
  }

  async function prepararExclusao(curso: CursoProgresso) {
    const discs = await sgeApi.listarDisciplinas(curso.curso_id);
    const discIds = new Set(discs.map((d) => d.id));
    const [temas, trabalhos, provas] = await Promise.all([
      sgeApi.listarTemas(),
      sgeApi.listarTrabalhos(),
      sgeApi.listarProvas(),
    ]);
    setAlvoExclusao({
      curso,
      disciplinas: discs.length,
      temas: temas.filter((t) => discIds.has(t.disciplina_id)).length,
      trabalhos: trabalhos.filter((t) => discIds.has(t.disciplina_id)).length,
      provas: provas.filter((p) => discIds.has(p.disciplina_id)).length,
    });
  }

  async function confirmarExclusao() {
    if (!alvoExclusao) return;
    setExcluindo(true);
    try {
      await sgeApi.deletarCurso(alvoExclusao.curso.curso_id);
      setAlvoExclusao(null);
      await carregar();
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <AppShell apiOnline={!erro}>
      <div className="mx-auto max-w-6xl space-y-8">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">Meus Cursos</h1>
          <p className="mt-1 text-sm text-status-neutral">
            Crie e acompanhe seus cursos com cálculo automático de progresso
          </p>
        </header>

        {erro && (
          <div className="rounded-sge-card border border-status-danger/40 bg-status-danger/10 p-3.5 text-sm">
            {erro}
          </div>
        )}

        {perfis.length === 0 && !carregando ? (
          <div className="rounded-sge-card border border-status-warning/40 bg-status-warning/10 p-4 text-sm">
            Antes de criar um curso,{" "}
            <Link
              href="/perfil"
              className="font-semibold text-primary-indigo hover:underline"
            >
              cadastre um perfil de estudante
            </Link>
            .
          </div>
        ) : (
          <form
            onSubmit={handleCriarCurso}
            className="grid gap-3 rounded-sge-card border border-border-subtle bg-surface-elevated p-5 sm:grid-cols-2 lg:grid-cols-5"
          >
            <select
              value={perfilId}
              onChange={(e) => setPerfilId(Number(e.target.value))}
              required
              className="rounded-xl border border-border-subtle bg-canvas-dark px-3 py-2.5 text-sm outline-none focus:border-border-focused"
            >
              {perfis.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Nome do curso *"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
            />
            <input
              type="text"
              placeholder="Instituição (ex: FATEC)"
              value={instituicao}
              onChange={(e) => setInstituicao(e.target.value)}
              className="rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
            />
            <div className="flex gap-2">
              <input
                type="date"
                title="Data de início"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="w-1/2 rounded-xl border border-border-subtle bg-canvas-dark px-2.5 py-2.5 text-xs outline-none focus:border-border-focused"
              />
              <input
                type="date"
                title="Data de término"
                value={dataTermino}
                onChange={(e) => setDataTermino(e.target.value)}
                className="w-1/2 rounded-xl border border-border-subtle bg-canvas-dark px-2.5 py-2.5 text-xs outline-none focus:border-border-focused"
              />
            </div>
            <button
              type="submit"
              disabled={salvando}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-indigo px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-indigo/90 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Novo Curso
            </button>
          </form>
        )}

        {carregando ? (
          <p className="text-sm text-status-neutral">Carregando cursos...</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cursos.map((curso) => (
              <div
                key={curso.curso_id}
                className="flex flex-col justify-between rounded-sge-card border border-border-subtle bg-surface-elevated p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-canvas-light">
                      {curso.nome}
                    </h2>
                    <p className="mt-1 text-xs text-status-neutral">
                      {curso.total_disciplinas}{" "}
                      {curso.total_disciplinas === 1
                        ? "disciplina"
                        : "disciplinas"}
                    </p>
                  </div>
                  <button
                    onClick={() => prepararExclusao(curso)}
                    className="rounded-lg p-1.5 text-status-neutral transition hover:bg-status-danger/15 hover:text-status-danger"
                    title="Excluir curso"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="my-5 flex items-center justify-between">
                  <StatusBadge status={curso.status} />
                  <ProgressRing progress={Number(curso.progresso)} />
                </div>

                <Link
                  href={`/cursos/${curso.curso_id}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-border-subtle bg-canvas-dark/60 px-3.5 py-2 text-xs font-semibold text-canvas-light transition hover:border-border-focused"
                >
                  Ver Disciplinas ({curso.total_disciplinas})
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      <CascadeDeleteModal
        isOpen={alvoExclusao !== null}
        entityName={alvoExclusao?.curso.nome ?? ""}
        entityType="Curso"
        dependencies={{
          disciplinas: alvoExclusao?.disciplinas ?? 0,
          temas: alvoExclusao?.temas ?? 0,
          trabalhos: alvoExclusao?.trabalhos ?? 0,
          provas: alvoExclusao?.provas ?? 0,
        }}
        onClose={() => setAlvoExclusao(null)}
        onConfirm={confirmarExclusao}
        isDeleting={excluindo}
      />
    </AppShell>
  );
}
