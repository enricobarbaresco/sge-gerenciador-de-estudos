'use client';

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Layers,
} from "lucide-react";

import { ProgressRing } from "@/components/motion";
import { AppShell } from "@/components/ui/AppShell";
import { MetricCard } from "@/components/ui/MetricCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { sgeApi } from "@/lib/api";
import type {
  CursoProgresso,
  DisciplinaProgresso,
  ItemSemanal,
  Prova,
  Trabalho,
} from "@/types/sge";

export default function DashboardPage() {
  const [cursos, setCursos] = useState<CursoProgresso[]>([]);
  const [disciplinas, setDisciplinas] = useState<DisciplinaProgresso[]>([]);
  const [trabalhos, setTrabalhos] = useState<Trabalho[]>([]);
  const [provas, setProvas] = useState<Prova[]>([]);
  const [itensSemanais, setItensSemanais] = useState<ItemSemanal[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarDashboard() {
      try {
        const [
          cursosData,
          disciplinasData,
          trabalhosData,
          provasData,
          semanaData,
        ] = await Promise.all([
          sgeApi.listarProgressoCursos(),
          sgeApi.listarProgressoDisciplinas(),
          sgeApi.listarTrabalhos(undefined, false),
          sgeApi.listarProvas(undefined, false),
          sgeApi.listarItensSemanais(),
        ]);
        setCursos(cursosData);
        setDisciplinas(disciplinasData);
        setTrabalhos(trabalhosData);
        setProvas(provasData);
        setItensSemanais(semanaData);
      } catch (err) {
        setErro(
          err instanceof Error
            ? err.message
            : "Não foi possível conectar com a API do SGE."
        );
      } finally {
        setCarregando(false);
      }
    }

    carregarDashboard();
  }, []);

  const totalTemas = disciplinas.reduce((acc, d) => acc + d.total_temas, 0);
  const temasConcluidos = disciplinas.reduce(
    (acc, d) => acc + Number(d.temas_concluidos),
    0
  );
  const percentualGlobal =
    totalTemas > 0 ? Math.round((temasConcluidos / totalTemas) * 100) : 0;

  return (
    <AppShell apiOnline={!erro}>
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p className="mt-1 text-sm text-status-neutral">
              Panorama consolidado dos seus cursos, temas e prazos acadêmicos
            </p>
          </div>
          <Link
            href="/cursos"
            className="inline-flex items-center gap-2 rounded-xl bg-primary-indigo px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-indigo/90"
          >
            Gerenciar Cursos
            <ArrowRight className="h-4 w-4" />
          </Link>
        </header>

        {carregando ? (
          <p className="text-sm text-status-neutral">
            Carregando dados do SGE...
          </p>
        ) : erro ? (
          <div className="rounded-sge-card border border-status-danger/40 bg-status-danger/10 p-4 text-sm">
            <p className="font-semibold">Falha ao carregar dados da API</p>
            <p className="mt-1 text-status-neutral">{erro}</p>
          </div>
        ) : (
          <>
            {/* Cards de Métricas Globais */}
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                label="Cursos Ativos"
                value={cursos.length}
                sublabel={`${disciplinas.length} disciplinas vinculadas`}
                icon={BookOpen}
                accentClass="bg-primary-indigo/15 text-primary-indigo"
              />
              <MetricCard
                label="Temas Concluídos"
                value={`${temasConcluidos}/${totalTemas}`}
                sublabel={`${percentualGlobal}% do conteúdo global`}
                icon={Layers}
                accentClass="bg-status-success/15 text-status-success"
              />
              <MetricCard
                label="Trabalhos Pendentes"
                value={trabalhos.length}
                sublabel={
                  trabalhos[0]
                    ? `Próximo: ${trabalhos[0].data_entrega}`
                    : "Nenhuma entrega pendente"
                }
                icon={ClipboardList}
                accentClass="bg-status-warning/15 text-status-warning"
              />
              <MetricCard
                label="Próximas Provas"
                value={provas.length}
                sublabel={
                  provas[0]
                    ? `Próxima: ${provas[0].data_realizacao}`
                    : "Nenhuma prova agendada"
                }
                icon={Clock}
                accentClass="bg-status-danger/15 text-status-danger"
              />
            </section>

            {/* Cursos em Andamento */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Cursos em Andamento</h2>
                <Link
                  href="/cursos"
                  className="text-xs font-medium text-primary-indigo hover:underline"
                >
                  Ver todos
                </Link>
              </div>

              {cursos.length === 0 ? (
                <div className="rounded-sge-card border border-border-subtle bg-surface-elevated p-6 text-sm text-status-neutral">
                  Nenhum curso cadastrado ainda.{" "}
                  <Link
                    href="/perfil"
                    className="font-medium text-primary-indigo hover:underline"
                  >
                    Crie seu perfil
                  </Link>{" "}
                  e adicione o primeiro curso em{" "}
                  <Link
                    href="/cursos"
                    className="font-medium text-primary-indigo hover:underline"
                  >
                    Meus Cursos
                  </Link>
                  .
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {cursos.map((curso) => (
                    <Link
                      key={curso.curso_id}
                      href={`/cursos/${curso.curso_id}`}
                      className="group flex items-center justify-between gap-4 rounded-sge-card border border-border-subtle bg-surface-elevated p-5 transition hover:border-border-focused"
                    >
                      <div className="space-y-2">
                        <h3 className="font-semibold text-canvas-light group-hover:text-primary-indigo">
                          {curso.nome}
                        </h3>
                        <p className="text-xs text-status-neutral">
                          {curso.total_disciplinas}{" "}
                          {curso.total_disciplinas === 1
                            ? "disciplina"
                            : "disciplinas"}
                        </p>
                        <StatusBadge status={curso.status} />
                      </div>
                      <ProgressRing progress={Number(curso.progresso)} />
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Prazos e Planner */}
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-sge-card border border-border-subtle bg-surface-elevated p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-status-warning" />
                  <h2 className="text-lg font-semibold">
                    Painel de Prazos Críticos
                  </h2>
                </div>
                <div className="space-y-2.5 text-sm">
                  {trabalhos.length === 0 && provas.length === 0 && (
                    <p className="text-status-neutral">
                      Nenhuma entrega ou prova pendente.
                    </p>
                  )}
                  {trabalhos.map((t) => (
                    <Link
                      key={`trab-${t.id}`}
                      href={`/disciplinas/${t.disciplina_id}`}
                      className="flex items-center justify-between rounded-xl border border-border-subtle bg-canvas-dark/60 px-3.5 py-2.5 transition hover:border-border-focused"
                    >
                      <span>
                        <strong className="text-status-info">Trabalho:</strong>{" "}
                        {t.nome}
                      </span>
                      <span className="text-xs text-status-neutral">
                        {t.data_entrega}
                      </span>
                    </Link>
                  ))}
                  {provas.map((p) => (
                    <Link
                      key={`prova-${p.id}`}
                      href={`/disciplinas/${p.disciplina_id}`}
                      className="flex items-center justify-between rounded-xl border border-l-4 border-border-subtle border-l-status-danger bg-canvas-dark/60 px-3.5 py-2.5 transition hover:border-border-focused"
                    >
                      <span>
                        <strong className="text-status-danger">Prova:</strong>{" "}
                        {p.nome}
                      </span>
                      <span className="text-xs text-status-neutral">
                        {p.data_realizacao}
                      </span>
                    </Link>
                  ))}
                </div>
              </section>

              <section className="rounded-sge-card border border-border-subtle bg-surface-elevated p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-status-success" />
                    <h2 className="text-lg font-semibold">Planner Semanal</h2>
                  </div>
                  <Link
                    href="/semana"
                    className="text-xs font-medium text-primary-indigo hover:underline"
                  >
                    Abrir grade
                  </Link>
                </div>
                <div className="space-y-2.5 text-sm">
                  {itensSemanais.length === 0 ? (
                    <p className="text-status-neutral">
                      Nenhum item semanal cadastrado.
                    </p>
                  ) : (
                    itensSemanais.slice(0, 6).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-xl border border-border-subtle bg-canvas-dark/60 px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-2.5">
                          <CheckCircle2
                            className={`h-4 w-4 ${
                              item.concluido
                                ? "text-status-success"
                                : "text-status-neutral"
                            }`}
                          />
                          <span
                            className={
                              item.concluido
                                ? "line-through text-status-neutral"
                                : ""
                            }
                          >
                            {item.titulo}
                          </span>
                        </div>
                        <span className="text-xs text-status-neutral">
                          {item.dia_semana}
                          {item.horario ? ` • ${item.horario.slice(0, 5)}` : ""}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
