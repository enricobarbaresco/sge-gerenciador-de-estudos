'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  User,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/cursos", label: "Meus Cursos", icon: BookOpen },
  { href: "/semana", label: "Planner Semanal", icon: CalendarDays },
  { href: "/perfil", label: "Perfil", icon: User },
];

interface AppShellProps {
  children: React.ReactNode;
  apiOnline?: boolean | null;
}

export function AppShell({ children, apiOnline = null }: AppShellProps) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen flex-col bg-canvas-dark text-canvas-light md:flex-row">
      {/* Sidebar de Navegação */}
      <aside className="w-full border-b border-border-subtle bg-surface-elevated/70 px-4 py-5 md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-indigo text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-sm font-bold tracking-tight">SGE</span>
            <span className="block text-[11px] text-status-neutral">
              Gestão de Estudos
            </span>
          </div>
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

        {apiOnline !== null && (
          <div className="mt-6 hidden items-center gap-2 rounded-xl border border-border-subtle bg-canvas-dark/60 px-3 py-2 text-xs text-status-neutral md:flex">
            <span
              className={`h-2 w-2 rounded-full ${
                apiOnline ? "bg-status-success" : "bg-status-danger"
              }`}
            />
            {apiOnline ? "API FastAPI conectada" : "API offline"}
          </div>
        )}
      </aside>

      {/* Conteúdo Principal */}
      <main className="flex-1 px-5 py-8 md:px-10">{children}</main>
    </div>
  );
}
