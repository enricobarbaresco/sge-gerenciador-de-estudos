'use client';

import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Plus, Trash2 } from "lucide-react";

import { CascadeDeleteModal, ProgressRing } from "@/components/motion";
import { AppShell } from "@/components/ui/AppShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { sgeApi } from "@/lib/api";
import type { CursoProgresso, DisciplinaProgresso } from "@/types/sge";

export default function CursoDetalhePage() {
  const params = useParams<{ id: string }>();
  const cursoId = Number(params.id);

  const [curso, setCurso] = useState<CursoProgresso | null>(null);
  const [disciplinas, setDisciplinas] = useState<DisciplinaProgresso[]>([]);
  const [nome, setNome] = useState("");
  const [professor, setProfessor] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [alvoExclusao, setAlvoExclusao] = useState<{
    disciplina: DisciplinaProgresso;
    temas: number;
    trabalhos: number;
    provas: number;
  } | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  const carregar = useCallback(async () => {
    try {
      const [cursoData, discsData] = await Promise.all([
        sgeApi.obterProgressoCurso(cursoId),
        sgeApi.listarProgressoDisciplinas(cursoId),
      ]);
      setCurso(cursoData);
      setDisciplinas(discsData);
      setErro(null);
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : "Erro ao carregar curso."
      );
    } finally {
      setCarregando(false);
    }
  }, [cursoId]);

  useEffect(() => {
    if (!Number.isNaN(cursoId)) carregar();
  }, [cursoId, carregar]);

  async function handleCriarDisciplina(e: FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return;
    setSalvando(true);
    try {
      await sgeApi.criarDisciplina({
        curso_id: cursoId,
        nome: nome.trim(),
        professor: professor.trim() || null,
      });
      setNome("");
      setProfessor("");
      await carregar();
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : "Erro ao criar disciplina."
      );
    } finally {
      setSalvando(false);
    }
  }

  async function prepararExclusao(disciplina: DisciplinaProgresso) {
    const [temas, trabalhos, provas] = await Promise.all([
      sgeApi.listarTemas(disciplina.disciplina_id),
      sgeApi.listarTrabalhos(disciplina.disciplina_id),
      sgeApi.listarProvas(disciplina.disciplina_id),
    ]);
    setAlvoExclusao({
      disciplina,
      temas: temas.length,
      trabalhos: trabalhos.length,
      provas: provas.length,
    });
  }

  async function confirmarExclusao() {
    if (!alvoExclusao) return;
    setExcluindo(true);
    try {
      await sgeApi.deletarDisciplina(alvoExclusao.disciplina.disciplina_id);
      setAlvoExclusao(null);
      await carregar();
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <AppShell apiOnline={!erro}>
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <Link
            href="/cursos"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-status-neutral hover:text-canvas-light"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar para Meus Cursos
          </Link>
        </div>

        {carregando ? (
          <p className="text-sm text-status-neutral">Carregando curso...</p>
        ) : erro || !curso ? (
          <div className="rounded-sge-card border border-status-danger/40 bg-status-danger/10 p-4 text-sm">
            {erro ?? "Curso não encontrado."}
          </div>
        ) : (
          <>
            <header className="flex flex-wrap items-center justify-between gap-4 rounded-sge-card border border-border-subtle bg-surface-elevated p-6">
              <div className="space-y-2">
                <h1 className="text-2xl font-bold tracking-tight">
                  {curso.nome}
                </h1>
                <div className="flex items-center gap-3">
                  <StatusBadge status={curso.status} />
                  <span className="text-xs text-status-neutral">
                    {curso.total_disciplinas} disciplinas vinculadas
                  </span>
                </div>
              </div>
              <ProgressRing progress={Number(curso.progresso)} size={80} />
            </header>

            <form
              onSubmit={handleCriarDisciplina}
              className="grid gap-3 rounded-sge-card border border-border-subtle bg-surface-elevated p-5 sm:grid-cols-3"
            >
              <input
                type="text"
                required
                placeholder="Nome da disciplina *"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
              />
              <input
                type="text"
                placeholder="Professor (opcional)"
                value={professor}
                onChange={(e) => setProfessor(e.target.value)}
                className="rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
              />
              <button
                type="submit"
                disabled={salvando}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-indigo px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-indigo/90 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                Adicionar Disciplina
              </button>
            </form>

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {disciplinas.map((disc) => (
                <div
                  key={disc.disciplina_id}
                  className="flex flex-col justify-between rounded-sge-card border border-border-subtle bg-surface-elevated p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-semibold text-canvas-light">
                        {disc.nome}
                      </h2>
                      <p className="mt-1 text-xs text-status-neutral">
                        {disc.professor || "Professor não informado"}
                      </p>
                      <p className="mt-1 text-xs text-status-neutral">
                        {disc.temas_concluidos}/{disc.total_temas} temas
                        concluídos
                      </p>
                    </div>
                    <button
                      onClick={() => prepararExclusao(disc)}
                      className="rounded-lg p-1.5 text-status-neutral transition hover:bg-status-danger/15 hover:text-status-danger"
                      title="Excluir disciplina"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="my-5 flex items-center justify-between">
                    <StatusBadge status={disc.status} />
                    <ProgressRing progress={Number(disc.progresso)} />
                  </div>

                  <Link
                    href={`/disciplinas/${disc.disciplina_id}`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-border-subtle bg-canvas-dark/60 px-3.5 py-2 text-xs font-semibold text-canvas-light transition hover:border-border-focused"
                  >
                    Gerenciar Temas e Avaliações
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </section>
          </>
        )}
      </div>

      <CascadeDeleteModal
        isOpen={alvoExclusao !== null}
        entityName={alvoExclusao?.disciplina.nome ?? ""}
        entityType="Disciplina"
        dependencies={{
          disciplinas: 1,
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
