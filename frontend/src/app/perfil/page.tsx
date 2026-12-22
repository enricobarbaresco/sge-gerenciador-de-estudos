'use client';

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Save, Trash2, User } from "lucide-react";

import { CascadeDeleteModal } from "@/components/motion";
import { AppShell } from "@/components/ui/AppShell";
import { sgeApi } from "@/lib/api";
import { clearAuthSession, getToken, saveAuthSession } from "@/lib/auth";
import type { Perfil } from "@/types/sge";

export default function PerfilPage() {
  const router = useRouter();
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const [confirmarExclusao, setConfirmarExclusao] = useState(false);
  const [deps, setDeps] = useState({
    disciplinas: 0,
    temas: 0,
    trabalhos: 0,
    provas: 0,
  });
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => {
    async function carregar() {
      try {
        const me = await sgeApi.me();
        setPerfil(me);
        setNome(me.nome);
        setEmail(me.email);
        setDataNascimento(me.data_nascimento ?? "");
        setErro(null);
      } catch (err) {
        setErro(
          err instanceof Error ? err.message : "Erro ao carregar perfil."
        );
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  async function handleSalvar(e: FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !email.trim()) return;
    setSalvando(true);
    setMensagem(null);
    setErro(null);
    try {
      const atualizado = await sgeApi.atualizarMeuPerfil({
        nome: nome.trim(),
        email: email.trim(),
        data_nascimento: dataNascimento || null,
      });
      setPerfil(atualizado);
      const token = getToken();
      if (token) saveAuthSession(token, atualizado);
      setMensagem("Dados do perfil atualizados com sucesso.");
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : "Erro ao atualizar perfil."
      );
    } finally {
      setSalvando(false);
    }
  }

  async function prepararExclusao() {
    const [discs, temas, trabalhos, provas] = await Promise.all([
      sgeApi.listarDisciplinas(),
      sgeApi.listarTemas(),
      sgeApi.listarTrabalhos(),
      sgeApi.listarProvas(),
    ]);
    setDeps({
      disciplinas: discs.length,
      temas: temas.length,
      trabalhos: trabalhos.length,
      provas: provas.length,
    });
    setConfirmarExclusao(true);
  }

  async function handleExcluirConta() {
    setExcluindo(true);
    try {
      await sgeApi.deletarMeuPerfil();
      clearAuthSession();
      router.replace("/login");
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <AppShell apiOnline={!erro}>
      <div className="mx-auto max-w-3xl space-y-8">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">Meu Perfil</h1>
          <p className="mt-1 text-sm text-status-neutral">
            Gerencie seus dados pessoais e credenciais da conta
          </p>
        </header>

        {erro && (
          <div className="rounded-sge-card border border-status-danger/40 bg-status-danger/10 p-3.5 text-sm">
            {erro}
          </div>
        )}

        {mensagem && (
          <div className="rounded-sge-card border border-status-success/40 bg-status-success/10 p-3.5 text-sm text-status-success">
            {mensagem}
          </div>
        )}

        {carregando ? (
          <p className="text-sm text-status-neutral">Carregando perfil...</p>
        ) : perfil ? (
          <div className="space-y-6">
            <form
              onSubmit={handleSalvar}
              className="space-y-4 rounded-sge-card border border-border-subtle bg-surface-elevated p-6"
            >
              <div className="flex items-center gap-3 border-b border-border-subtle pb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-indigo/15 text-primary-indigo">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold">{perfil.nome}</p>
                  <p className="text-xs text-status-neutral">{perfil.email}</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-status-neutral">
                    Nome completo
                  </label>
                  <input
                    type="text"
                    required
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className="w-full rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-status-neutral">
                    E-mail
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
                  />
                </div>
              </div>

              <div className="max-w-xs">
                <label className="mb-1.5 block text-xs font-medium text-status-neutral">
                  Data de nascimento
                </label>
                <input
                  type="date"
                  value={dataNascimento}
                  onChange={(e) => setDataNascimento(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
                />
              </div>

              <button
                type="submit"
                disabled={salvando}
                className="inline-flex items-center gap-2 rounded-xl bg-primary-indigo px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-indigo/90 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {salvando ? "Salvando..." : "Salvar alterações"}
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-sge-card border border-status-danger/30 bg-status-danger/5 p-5">
              <div>
                <h2 className="text-sm font-semibold text-status-danger">
                  Zona de perigo
                </h2>
                <p className="mt-0.5 text-xs text-status-neutral">
                  Excluir sua conta remove permanentemente todos os seus cursos,
                  disciplinas, temas e planner semanal.
                </p>
              </div>
              <button
                onClick={prepararExclusao}
                className="inline-flex items-center gap-1.5 rounded-xl bg-status-danger px-4 py-2 text-xs font-semibold text-white transition hover:bg-status-danger/90"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Excluir minha conta
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <CascadeDeleteModal
        isOpen={confirmarExclusao}
        entityName={perfil?.nome ?? ""}
        entityType="Perfil"
        dependencies={deps}
        onClose={() => setConfirmarExclusao(false)}
        onConfirm={handleExcluirConta}
        isDeleting={excluindo}
      />
    </AppShell>
  );
}
