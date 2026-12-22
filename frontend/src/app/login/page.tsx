'use client';

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { GraduationCap, LogIn } from "lucide-react";

import { sgeApi } from "@/lib/api";
import { saveAuthSession } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      const res = await sgeApi.login({ email, senha });
      saveAuthSession(res.access_token, res.perfil);
      router.replace("/");
    } catch (err) {
      setErro(
        err instanceof Error
          ? "E-mail ou senha inválidos."
          : "Não foi possível realizar o login."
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
            <h1 className="text-xl font-bold tracking-tight">Entrar no SGE</h1>
            <p className="text-xs text-status-neutral">
              Sistema de Gerenciamento de Estudos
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
              E-mail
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
              Senha
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="Sua senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full rounded-xl border border-border-subtle bg-canvas-dark px-3.5 py-2.5 text-sm outline-none focus:border-border-focused"
            />
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-indigo px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-indigo/90 disabled:opacity-50"
          >
            <LogIn className="h-4 w-4" />
            {enviando ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-status-neutral">
          Ainda não tem conta?{" "}
          <Link
            href="/cadastro"
            className="font-semibold text-primary-indigo hover:underline"
          >
            Criar conta gratuita
          </Link>
        </p>
      </div>
    </div>
  );
}
