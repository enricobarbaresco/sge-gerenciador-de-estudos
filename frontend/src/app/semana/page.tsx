'use client';

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { CheckCircle2, Plus, Trash2 } from "lucide-react";

import { AppShell } from "@/components/ui/AppShell";
import { sgeApi } from "@/lib/api";
import {
  DIAS_SEMANA,
  type DiaSemana,
  type ItemSemanal,
  type Perfil,
} from "@/types/sge";

export default function SemanaPage() {
  const [itens, setItens] = useState<ItemSemanal[]>([]);
  const [perfis, setPerfis] = useState<Perfil[]>([]);
  const [perfilId, setPerfilId] = useState<number | "">("");
  const [titulo, setTitulo] = useState("");
  const [diaSemana, setDiaSemana] = useState<DiaSemana>("Segunda");
  const [horario, setHorario] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  async function carregar() {
    try {
      const [itensData, perfisData] = await Promise.all([
        sgeApi.listarItensSemanais(),
        sgeApi.listarPerfis(),
      ]);
      setItens(itensData);
      setPerfis(perfisData);
      if (perfisData.length > 0 && perfilId === "") {
        setPerfilId(perfisData[0].id);
      }
      setErro(null);
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : "Erro ao carregar planner semanal."
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function handleCriar(e: FormEvent) {
    e.preventDefault();
    if (!titulo.trim() || perfilId === "") return;
    await sgeApi.criarItemSemanal({
      perfil_id: Number(perfilId),
      titulo: titulo.trim(),
      dia_semana: diaSemana,
      horario: horario ? `${horario}:00` : null,
      observacoes: observacoes.trim() || null,
    });
    setTitulo("");
    setHorario("");
    setObservacoes("");
    await carregar();
  }

  async function handleToggle(itemId: number) {
    await sgeApi.alternarItemSemanal(itemId);
    await carregar();
  }

  async function handleDeletar(itemId: number) {
    await sgeApi.deletarItemSemanal(itemId);
    await carregar();
  }

  return (
    <AppShell apiOnline={!erro}>
      <div className="mx-auto max-w-7xl space-y-8">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">
            Organização Semanal (Planner)
          </h1>
          <p className="mt-1 text-sm text-status-neutral">
            Planeje suas tarefas e horários de Segunda a Domingo
          </p>
        </header>

        {erro && (
          <div className="rounded-sge-card border border-status-danger/40 bg-status-danger/10 p-3.5 text-sm">
            {erro}
          </div>
        )}

        {perfis.length === 0 && !carregando ? (
          <div className="rounded-sge-card border border-status-warning/40 bg-status-warning/10 p-4 text-sm">
            Antes de adicionar tarefas ao planner,{" "}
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
            onSubmit={handleCriar}
            className="grid gap-3 rounded-sge-card border border-border-subtle bg-surface-elevated p-5 sm:grid-cols-2 lg:grid-cols-6"
          >
            <select
              value={perfilId}
              onChange={(e) => setPerfilId(Number(e.target.value))}
              className="rounded-xl border border-border-subtle bg-canvas-dark px-3 py-2.5 text-sm outline-none focus:border-border-focused"
            >
              {perfis.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
            <select
              value={diaSemana}
              onChange={(e) => setDiaSemana(e.target.value as DiaSemana)}
              className="rounded-xl border border-border-subtle bg-canvas-dark px-3 py-2.5 text-sm outline-none focus:border-border-focused"
            >
              {DIAS_SEMANA.map((dia) => (
                <option key={dia} value={dia}>
                  {dia}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Título da tarefa *"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
            />
            <input
              type="time"
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              className="rounded-xl border border-border-subtle bg-canvas-dark px-3 py-2.5 text-sm outline-none focus:border-border-focused"
            />
            <input
              type="text"
              placeholder="Observações (opcional)"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              className="rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-indigo px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-indigo/90"
            >
              <Plus className="h-4 w-4" />
              Adicionar
            </button>
          </form>
        )}

        {/* Grade de 7 Colunas */}
        <section className="grid gap-3 md:grid-cols-2 lg:grid-cols-7">
          {DIAS_SEMANA.map((dia) => {
            const itensDia = itens.filter((i) => i.dia_semana === dia);
            return (
              <div
                key={dia}
                className="flex flex-col rounded-sge-card border border-border-subtle bg-surface-elevated p-3.5"
              >
                <div className="mb-3 flex items-center justify-between border-b border-border-subtle pb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-canvas-light">
                    {dia}
                  </span>
                  <span className="rounded-full bg-surface-subtle px-2 py-0.5 text-[11px] font-semibold text-status-neutral">
                    {itensDia.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {itensDia.length === 0 ? (
                    <p className="text-xs text-status-neutral/70">Sem tarefas</p>
                  ) : (
                    itensDia.map((item) => (
                      <div
                        key={item.id}
                        className="group rounded-xl border border-border-subtle bg-canvas-dark/70 p-2.5 text-xs transition hover:border-border-focused"
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <button
                            onClick={() => handleToggle(item.id)}
                            className="flex flex-1 items-start gap-2 text-left"
                          >
                            <CheckCircle2
                              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                item.concluido
                                  ? "text-status-success"
                                  : "text-status-neutral"
                              }`}
                            />
                            <div>
                              {item.horario && (
                                <span className="block font-mono text-[11px] text-primary-indigo">
                                  {item.horario.slice(0, 5)}
                                </span>
                              )}
                              <span
                                className={`font-medium ${
                                  item.concluido
                                    ? "line-through text-status-neutral"
                                    : "text-canvas-light"
                                }`}
                              >
                                {item.titulo}
                              </span>
                              {item.observacoes && (
                                <p className="mt-1 text-[11px] text-status-neutral">
                                  {item.observacoes}
                                </p>
                              )}
                            </div>
                          </button>
                          <button
                            onClick={() => handleDeletar(item.id)}
                            className="opacity-60 transition hover:text-status-danger group-hover:opacity-100"
                            title="Remover tarefa"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </AppShell>
  );
}
