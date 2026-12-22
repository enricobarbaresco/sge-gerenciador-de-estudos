'use client';

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { GraduationCap, UserPlus } from "lucide-react";

import { sgeApi } from "@/lib/api";
import { saveAuthSession } from "@/lib/auth";

export default function CadastroPage() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    if (senha.length < 8) {
      setErro("A senha deve ter pelo menos 8 caracteres.");
      return;
    }
    setEnviando(true);
    try {
      const res = await sgeApi.cadastrar({
        nome: nome.trim(),
        email: email.trim(),
        senha,
        data_nascimento: dataNascimento || null,
      });
      saveAuthSession(res.access_token, res.perfil);
      router.replace("/");
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : "Não foi possível concluir o cadastro."
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas-dark px-4 text-canvas-light">
      <div className="w-full max-w-md rounded-sge-card border border-border-subtle bg-surface-elevated p-8 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-indigo text-white">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              Criar conta no SGE
            </h1>
            <p className="text-xs text-status-neutral">
              Organize seus estudos com segurança e privacidade
            </p>
          </div>
        </div>

        {erro && (
          <div className="mb-4 rounded-xl border border-status-danger/40 bg-status-danger/10 p-3 text-xs text-canvas-light">
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-status-neutral">
              Nome completo *
            </label>
            <input
              type="text"
              required
              placeholder="Seu nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-status-neutral">
              E-mail *
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="voce@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-status-neutral">
              Senha (mínimo 8 caracteres) *
            </label>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Crie uma senha forte"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-status-neutral">
              Data de nascimento (opcional)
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
            disabled={enviando}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-indigo px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-indigo/90 disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />
            {enviando ? "Criando conta..." : "Criar conta"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-status-neutral">
          Já possui uma conta?{" "}
          <Link
            href="/login"
            className="font-semibold text-primary-indigo hover:underline"
          >
            Fazer login
          </Link>
        </p>
      </div>
    </div>
  );
}
