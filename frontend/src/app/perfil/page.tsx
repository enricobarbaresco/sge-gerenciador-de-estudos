'use client';

import { FormEvent, useEffect, useState } from "react";
import { Plus, Trash2, User } from "lucide-react";

import { CascadeDeleteModal } from "@/components/motion";
import { AppShell } from "@/components/ui/AppShell";
import { sgeApi } from "@/lib/api";
import type { Perfil } from "@/types/sge";

export default function PerfilPage() {
  const [perfis, setPerfis] = useState<Perfil[]>([]);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [alvoExclusao, setAlvoExclusao] = useState<{
    perfil: Perfil;
    cursos: number;
    disciplinas: number;
    temas: number;
    trabalhos: number;
    provas: number;
  } | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  async function carregar() {
    try {
      setPerfis(await sgeApi.listarPerfis());
      setErro(null);
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : "Erro ao carregar perfis."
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
    if (!nome.trim()) return;
    setSalvando(true);
    try {
      await sgeApi.criarPerfil({
        nome: nome.trim(),
        email: email.trim() || null,
        data_nascimento: dataNascimento || null,
      });
      setNome("");
      setEmail("");
      setDataNascimento("");
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro ao criar perfil.");
    } finally {
      setSalvando(false);
    }
  }

  async function prepararExclusao(perfil: Perfil) {
    const cursos = await sgeApi.listarCursos(perfil.id);
    const cursoIds = new Set(cursos.map((c) => c.id));
    const todasDiscs = await sgeApi.listarDisciplinas();
    const discsDoPerfil = todasDiscs.filter((d) => cursoIds.has(d.curso_id));
    const discIds = new Set(discsDoPerfil.map((d) => d.id));
    const [temas, trabalhos, provas] = await Promise.all([
      sgeApi.listarTemas(),
      sgeApi.listarTrabalhos(),
      sgeApi.listarProvas(),
    ]);
    setAlvoExclusao({
      perfil,
      cursos: cursos.length,
      disciplinas: discsDoPerfil.length,
      temas: temas.filter((t) => discIds.has(t.disciplina_id)).length,
      trabalhos: trabalhos.filter((t) => discIds.has(t.disciplina_id)).length,
      provas: provas.filter((p) => discIds.has(p.disciplina_id)).length,
    });
  }

  async function confirmarExclusao() {
    if (!alvoExclusao) return;
    setExcluindo(true);
    try {
      await sgeApi.deletarPerfil(alvoExclusao.perfil.id);
      setAlvoExclusao(null);
      await carregar();
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <AppShell apiOnline={!erro}>
      <div className="mx-auto max-w-4xl space-y-8">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">
            Perfis de Estudante
          </h1>
          <p className="mt-1 text-sm text-status-neutral">
            Cadastre o perfil principal para vincular cursos e planner semanal
          </p>
        </header>

        {erro && (
          <div className="rounded-sge-card border border-status-danger/40 bg-status-danger/10 p-3.5 text-sm">
            {erro}
          </div>
        )}

        <form
          onSubmit={handleCriar}
          className="grid gap-4 rounded-sge-card border border-border-subtle bg-surface-elevated p-5 sm:grid-cols-3"
        >
          <input
            type="text"
            required
            placeholder="Nome completo *"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
          />
          <input
            type="email"
            placeholder="E-mail (opcional)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
          />
          <div className="flex gap-2">
            <input
              type="date"
              value={dataNascimento}
              onChange={(e) => setDataNascimento(e.target.value)}
              className="flex-1 rounded-xl border border-border-subtle bg-canvas-dark px-3 py-2.5 text-sm outline-none focus:border-border-focused"
            />
            <button
              type="submit"
              disabled={salvando}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary-indigo px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-indigo/90 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Criar
            </button>
          </div>
        </form>

        <section className="space-y-3">
          {carregando ? (
            <p className="text-sm text-status-neutral">Carregando perfis...</p>
          ) : perfis.length === 0 ? (
            <p className="text-sm text-status-neutral">
              Nenhum perfil cadastrado ainda.
            </p>
          ) : (
            perfis.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-sge-card border border-border-subtle bg-surface-elevated p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-indigo/15 text-primary-indigo">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold">{p.nome}</p>
                    <p className="text-xs text-status-neutral">
                      ID #{p.id}
                      {p.email ? ` • ${p.email}` : ""}
                      {p.data_nascimento ? ` • Nasc: ${p.data_nascimento}` : ""}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => prepararExclusao(p)}
                  className="rounded-lg p-2 text-status-neutral transition hover:bg-status-danger/15 hover:text-status-danger"
                  title="Excluir perfil"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </section>
      </div>

      <CascadeDeleteModal
        isOpen={alvoExclusao !== null}
        entityName={alvoExclusao?.perfil.nome ?? ""}
        entityType="Perfil"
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
