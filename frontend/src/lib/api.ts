import type {
  CursoProgresso,
  DisciplinaProgresso,
  ItemSemanal,
  Perfil,
  Prova,
  Tema,
  Trabalho,
} from "@/types/sge";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Erro ${response.status} em ${path}: ${detail}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const sgeApi = {
  health: () => request<{ status: string; database: string }>("/health"),
  listarPerfis: () => request<Perfil[]>("/perfis/"),
  listarProgressoCursos: (perfilId?: number) =>
    request<CursoProgresso[]>(
      perfilId ? `/cursos/progresso?perfil_id=${perfilId}` : "/cursos/progresso"
    ),
  listarProgressoDisciplinas: (cursoId?: number) =>
    request<DisciplinaProgresso[]>(
      cursoId
        ? `/disciplinas/progresso?curso_id=${cursoId}`
        : "/disciplinas/progresso"
    ),
  listarTemas: (disciplinaId?: number) =>
    request<Tema[]>(
      disciplinaId ? `/temas/?disciplina_id=${disciplinaId}` : "/temas/"
    ),
  alternarTema: (temaId: number) =>
    request<Tema>(`/temas/${temaId}/toggle`, { method: "PATCH" }),
  listarTrabalhos: (entregue?: boolean) =>
    request<Trabalho[]>(
      entregue !== undefined ? `/trabalhos/?entregue=${entregue}` : "/trabalhos/"
    ),
  listarProvas: (concluida?: boolean) =>
    request<Prova[]>(
      concluida !== undefined ? `/provas/?concluida=${concluida}` : "/provas/"
    ),
  listarItensSemanais: (perfilId?: number) =>
    request<ItemSemanal[]>(
      perfilId
        ? `/itens-semanais/?perfil_id=${perfilId}`
        : "/itens-semanais/"
    ),
  alternarItemSemanal: (itemId: number) =>
    request<ItemSemanal>(`/itens-semanais/${itemId}/toggle`, {
      method: "PATCH",
    }),
};
