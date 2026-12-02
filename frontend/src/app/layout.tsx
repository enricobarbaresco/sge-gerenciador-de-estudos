import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SGE — Sistema de Gerenciamento de Estudos",
  description:
    "Organize cursos, disciplinas, temas, prazos de trabalhos/provas e sua rotina semanal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-canvas-dark text-canvas-light antialiased">
        {children}
      </body>
    </html>
  );
}
