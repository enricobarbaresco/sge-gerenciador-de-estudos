import type {
  Curso,
  CursoCreate,
  CursoProgresso,
  Disciplina,
  DisciplinaCreate,
  DisciplinaProgresso,
  ItemSemanal,
  ItemSemanalCreate,
  Perfil,
  PerfilCreate,
  Prova,
  ProvaCreate,
  Tema,
  TemaCreate,
  Trabalho,
  TrabalhoCreate,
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

  // Perfis
  listarPerfis: () => request<Perfil[]>("/perfis/"),
  criarPerfil: (payload: PerfilCreate) =>
    request<Perfil>("/perfis/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  atualizarPerfil: (id: number, payload: Partial<PerfilCreate>) =>
    request<Perfil>(`/perfis/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deletarPerfil: (id: number) =>
    request<void>(`/perfis/${id}`, { method: "DELETE" }),

  // Cursos
  listarCursos: (perfilId?: number) =>
    request<Curso[]>(perfilId ? `/cursos/?perfil_id=${perfilId}` : "/cursos/"),
  obterCurso: (cursoId: number) => request<Curso>(`/cursos/${cursoId}`),
  listarProgressoCursos: (perfilId?: number) =>
    request<CursoProgresso[]>(
      perfilId ? `/cursos/progresso?perfil_id=${perfilId}` : "/cursos/progresso"
    ),
  obterProgressoCurso: (cursoId: number) =>
    request<CursoProgresso>(`/cursos/${cursoId}/progresso`),
  criarCurso: (payload: CursoCreate) =>
    request<Curso>("/cursos/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deletarCurso: (cursoId: number) =>
    request<void>(`/cursos/${cursoId}`, { method: "DELETE" }),

  // Disciplinas
  listarDisciplinas: (cursoId?: number) =>
    request<Disciplina[]>(
      cursoId ? `/disciplinas/?curso_id=${cursoId}` : "/disciplinas/"
    ),
  obterDisciplina: (disciplinaId: number) =>
    request<Disciplina>(`/disciplinas/${disciplinaId}`),
  listarProgressoDisciplinas: (cursoId?: number) =>
    request<DisciplinaProgresso[]>(
      cursoId
        ? `/disciplinas/progresso?curso_id=${cursoId}`
        : "/disciplinas/progresso"
    ),
  obterProgressoDisciplina: (disciplinaId: number) =>
    request<DisciplinaProgresso>(`/disciplinas/${disciplinaId}/progresso`),
  criarDisciplina: (payload: DisciplinaCreate) =>
    request<Disciplina>("/disciplinas/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deletarDisciplina: (disciplinaId: number) =>
    request<void>(`/disciplinas/${disciplinaId}`, { method: "DELETE" }),

  // Temas
  listarTemas: (disciplinaId?: number) =>
    request<Tema[]>(
      disciplinaId ? `/temas/?disciplina_id=${disciplinaId}` : "/temas/"
    ),
  criarTema: (payload: TemaCreate) =>
    request<Tema>("/temas/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  alternarTema: (temaId: number) =>
    request<Tema>(`/temas/${temaId}/toggle`, { method: "PATCH" }),
  deletarTema: (temaId: number) =>
    request<void>(`/temas/${temaId}`, { method: "DELETE" }),

  // Trabalhos
  listarTrabalhos: (disciplinaId?: number, entregue?: boolean) => {
    const params = new URLSearchParams();
    if (disciplinaId !== undefined)
      params.set("disciplina_id", String(disciplinaId));
    if (entregue !== undefined) params.set("entregue", String(entregue));
    const qs = params.toString();
    return request<Trabalho[]>(qs ? `/trabalhos/?${qs}` : "/trabalhos/");
  },
  criarTrabalho: (payload: TrabalhoCreate) =>
    request<Trabalho>("/trabalhos/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  atualizarTrabalho: (id: number, payload: Partial<TrabalhoCreate>) =>
    request<Trabalho>(`/trabalhos/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deletarTrabalho: (id: number) =>
    request<void>(`/trabalhos/${id}`, { method: "DELETE" }),

  // Provas
  listarProvas: (disciplinaId?: number, concluida?: boolean) => {
    const params = new URLSearchParams();
    if (disciplinaId !== undefined)
      params.set("disciplina_id", String(disciplinaId));
    if (concluida !== undefined) params.set("concluida", String(concluida));
    const qs = params.toString();
    return request<Prova[]>(qs ? `/provas/?${qs}` : "/provas/");
  },
  criarProva: (payload: ProvaCreate) =>
    request<Prova>("/provas/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  atualizarProva: (id: number, payload: Partial<ProvaCreate>) =>
    request<Prova>(`/provas/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deletarProva: (id: number) =>
    request<void>(`/provas/${id}`, { method: "DELETE" }),

  // Organização Semanal
  listarItensSemanais: (perfilId?: number) =>
    request<ItemSemanal[]>(
      perfilId
        ? `/itens-semanais/?perfil_id=${perfilId}`
        : "/itens-semanais/"
    ),
  criarItemSemanal: (payload: ItemSemanalCreate) =>
    request<ItemSemanal>("/itens-semanais/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  alternarItemSemanal: (itemId: number) =>
    request<ItemSemanal>(`/itens-semanais/${itemId}/toggle`, {
      method: "PATCH",
    }),
  deletarItemSemanal: (itemId: number) =>
    request<void>(`/itens-semanais/${itemId}`, { method: "DELETE" }),
};
