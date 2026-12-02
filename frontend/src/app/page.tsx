'use client';

import { useEffect, useState } from "react";
import { BookOpen, Calendar, CheckCircle2, Clock } from "lucide-react";

import { ProgressRing } from "@/components/motion";
import { sgeApi } from "@/lib/api";
import type { CursoProgresso, ItemSemanal, Prova, Trabalho } from "@/types/sge";

export default function DashboardPage() {
  const [cursos, setCursos] = useState<CursoProgresso[]>([]);
  const [trabalhos, setTrabalhos] = useState<Trabalho[]>([]);
  const [provas, setProvas] = useState<Prova[]>([]);
  const [itensSemanais, setItensSemanais] = useState<ItemSemanal[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarDashboard() {
      try {
        const [cursosData, trabalhosData, provasData, semanaData] =
          await Promise.all([
            sgeApi.listarProgressoCursos(),
            sgeApi.listarTrabalhos(false),
            sgeApi.listarProvas(false),
            sgeApi.listarItensSemanais(),
          ]);
        setCursos(cursosData);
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

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-canvas-light">
            SGE — Sistema de Gerenciamento de Estudos
          </h1>
          <p className="mt-1 text-sm text-status-neutral">
            Visão geral de cursos, prazos acadêmicos e rotina semanal
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface-elevated px-3.5 py-1.5 text-xs font-medium text-status-neutral">
          <span
            className={`h-2 w-2 rounded-full ${
              erro ? "bg-status-danger" : "bg-status-success"
            }`}
          />
          {erro ? "API offline" : "API conectada"}
        </span>
      </header>

      {carregando ? (
        <p className="text-sm text-status-neutral">Carregando dados do SGE...</p>
      ) : erro ? (
        <div className="rounded-sge-card border border-status-danger/40 bg-status-danger/10 p-4 text-sm text-canvas-light">
          <p className="font-semibold">Falha ao carregar dados da API</p>
          <p className="mt-1 text-status-neutral">{erro}</p>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Seção: Progresso dos Cursos */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary-indigo" />
              <h2 className="text-lg font-semibold">Cursos em Andamento</h2>
            </div>

            {cursos.length === 0 ? (
              <p className="text-sm text-status-neutral">
                Nenhum curso cadastrado ainda.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cursos.map((curso) => (
                  <div
                    key={curso.curso_id}
                    className="flex items-center justify-between gap-4 rounded-sge-card border border-border-subtle bg-surface-elevated p-5"
                  >
                    <div>
                      <h3 className="font-semibold text-canvas-light">
                        {curso.nome}
                      </h3>
                      <p className="mt-1 text-xs text-status-neutral">
                        {curso.total_disciplinas}{" "}
                        {curso.total_disciplinas === 1
                          ? "disciplina"
                          : "disciplinas"}
                      </p>
                      <span className="mt-3 inline-block rounded-full bg-surface-subtle px-2.5 py-0.5 text-xs text-canvas-light">
                        {curso.status}
                      </span>
                    </div>
                    <ProgressRing progress={Number(curso.progresso)} />
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Seção: Prazos Pendentes e Planner Semanal */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-sge-card border border-border-subtle bg-surface-elevated p-5">
              <div className="mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5 text-status-warning" />
                <h2 className="text-lg font-semibold">
                  Próximos Trabalhos e Provas
                </h2>
              </div>
              <div className="space-y-3 text-sm">
                {trabalhos.length === 0 && provas.length === 0 && (
                  <p className="text-status-neutral">
                    Nenhuma entrega ou prova pendente.
                  </p>
                )}
                {trabalhos.map((t) => (
                  <div
                    key={`trab-${t.id}`}
                    className="flex items-center justify-between rounded-lg border border-border-subtle bg-canvas-dark/60 px-3.5 py-2.5"
                  >
                    <span>
                      <strong className="text-status-info">Trabalho:</strong>{" "}
                      {t.nome}
                    </span>
                    <span className="text-xs text-status-neutral">
                      {t.data_entrega}
                    </span>
                  </div>
                ))}
                {provas.map((p) => (
                  <div
                    key={`prova-${p.id}`}
                    className="flex items-center justify-between rounded-lg border border-border-subtle bg-canvas-dark/60 px-3.5 py-2.5"
                  >
                    <span>
                      <strong className="text-status-warning">Prova:</strong>{" "}
                      {p.nome}
                    </span>
                    <span className="text-xs text-status-neutral">
                      {p.data_realizacao}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-sge-card border border-border-subtle bg-surface-elevated p-5">
              <div className="mb-4 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-status-success" />
                <h2 className="text-lg font-semibold">Organização Semanal</h2>
              </div>
              <div className="space-y-3 text-sm">
                {itensSemanais.length === 0 ? (
                  <p className="text-status-neutral">
                    Nenhum item semanal cadastrado.
                  </p>
                ) : (
                  itensSemanais.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-lg border border-border-subtle bg-canvas-dark/60 px-3.5 py-2.5"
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
        </div>
      )}
    </main>
  );
}
