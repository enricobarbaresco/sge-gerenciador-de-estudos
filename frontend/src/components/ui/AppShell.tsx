'use client';

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  User,
} from "lucide-react";

import {
  clearAuthSession,
  getStoredUser,
  getToken,
} from "@/lib/auth";
import type { Perfil } from "@/types/sge";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/cursos", label: "Meus Cursos", icon: BookOpen },
  { href: "/semana", label: "Planner Semanal", icon: CalendarDays },
  { href: "/perfil", label: "Meu Perfil", icon: User },
];

interface AppShellProps {
  children: React.ReactNode;
  apiOnline?: boolean | null;
}

export function AppShell({ children, apiOnline = null }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [usuario, setUsuario] = useState<Perfil | null>(null);
  const [verificado, setVerificado] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setUsuario(getStoredUser());
    setVerificado(true);
  }, [router]);

  function handleLogout() {
    clearAuthSession();
    router.replace("/login");
  }

  if (!verificado) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas-dark text-sm text-status-neutral">
        Verificando sessão...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas-dark text-canvas-light md:flex-row">
      {/* Sidebar de Navegação */}
      <aside className="flex w-full flex-col justify-between border-b border-border-subtle bg-surface-elevated/70 px-4 py-5 md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div>
          <div className="mb-6 flex items-center justify-between px-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-indigo text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <span className="block text-sm font-bold tracking-tight">
                  SGE
                </span>
                <span className="block text-[11px] text-status-neutral">
                  Gestão de Estudos
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs text-status-neutral hover:text-status-danger md:hidden"
              title="Sair da conta"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </button>
          </div>

          <nav className="flex gap-1 overflow-x-auto md:flex-col">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const ativo =
                href === "/"
                  ? pathname === "/"
                  : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    ativo
                      ? "bg-primary-indigo/15 text-primary-indigo"
                      : "text-status-neutral hover:bg-surface-subtle/50 hover:text-canvas-light"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 hidden space-y-2.5 md:block">
          {usuario && (
            <div className="rounded-xl border border-border-subtle bg-canvas-dark/60 px-3 py-2.5 text-xs">
              <p className="truncate font-semibold text-canvas-light">
                {usuario.nome}
              </p>
              <p className="truncate text-[11px] text-status-neutral">
                {usuario.email}
              </p>
            </div>
          )}

          {apiOnline !== null && (
            <div className="flex items-center gap-2 rounded-xl border border-border-subtle bg-canvas-dark/60 px-3 py-2 text-xs text-status-neutral">
              <span
                className={`h-2 w-2 rounded-full ${
                  apiOnline ? "bg-status-success" : "bg-status-danger"
                }`}
              />
              {apiOnline ? "API FastAPI conectada" : "API offline"}
            </div>
          )}

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl border border-border-subtle px-3 py-2 text-xs font-medium text-status-neutral transition hover:border-status-danger/40 hover:bg-status-danger/10 hover:text-status-danger"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair da conta
          </button>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <main className="flex-1 px-5 py-8 md:px-10">{children}</main>
    </div>
  );
}
