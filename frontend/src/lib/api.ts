import { clearAuthSession, getToken } from "@/lib/auth";
import type {
  CadastroPayload,
  Curso,
  CursoCreate,
  CursoProgresso,
  Disciplina,
  DisciplinaCreate,
  DisciplinaProgresso,
  ItemSemanal,
  ItemSemanalCreate,
  LoginPayload,
  Perfil,
  Prova,
  ProvaCreate,
  Tema,
  TemaCreate,
  TokenResponse,
  Trabalho,
  TrabalhoCreate,
} from "@/types/sge";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

async function request<T>(
  path: string,
  options?: RequestInit,
  requireAuth = true
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options?.headers as Record<string, string>) ?? {}),
  };

  if (requireAuth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (response.status === 401 && requireAuth) {
    clearAuthSession();
    if (
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/login") &&
      !window.location.pathname.startsWith("/cadastro")
    ) {
      window.location.href = "/login";
    }
  }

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
  health: () => request<{ status: string; database: string }>("/health", undefined, false),

  // Autenticação
  cadastrar: (payload: CadastroPayload) =>
    request<TokenResponse>(
      "/auth/cadastro",
      { method: "POST", body: JSON.stringify(payload) },
      false
    ),
  login: (payload: LoginPayload) =>
    request<TokenResponse>(
      "/auth/login",
      { method: "POST", body: JSON.stringify(payload) },
      false
    ),
  me: () => request<Perfil>("/auth/me"),

  // Perfil autenticado
  atualizarMeuPerfil: (payload: {
    nome?: string;
    email?: string;
    data_nascimento?: string | null;
  }) =>
    request<Perfil>("/perfis/me", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deletarMeuPerfil: () => request<void>("/perfis/me", { method: "DELETE" }),

  // Cursos
  listarCursos: () => request<Curso[]>("/cursos/"),
  obterCurso: (cursoId: number) => request<Curso>(`/cursos/${cursoId}`),
  listarProgressoCursos: () => request<CursoProgresso[]>("/cursos/progresso"),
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
  listarItensSemanais: () => request<ItemSemanal[]>("/itens-semanais/"),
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
