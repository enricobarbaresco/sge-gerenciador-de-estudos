export type DiaSemana =
  | "Segunda"
  | "Terça"
  | "Quarta"
  | "Quinta"
  | "Sexta"
  | "Sábado"
  | "Domingo";

export const DIAS_SEMANA: DiaSemana[] = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
  "Domingo",
];

export interface Perfil {
  id: number;
  nome: string;
  data_nascimento: string | null;
  email: string | null;
}

export interface PerfilCreate {
  nome: string;
  data_nascimento?: string | null;
  email?: string | null;
}

export interface Curso {
  id: number;
  perfil_id: number;
  nome: string;
  descricao: string | null;
  instituicao: string | null;
  data_inicio: string | null;
  data_termino: string | null;
}

export interface CursoCreate {
  perfil_id: number;
  nome: string;
  descricao?: string | null;
  instituicao?: string | null;
  data_inicio?: string | null;
  data_termino?: string | null;
}

export interface CursoProgresso {
  curso_id: number;
  perfil_id: number;
  nome: string;
  total_disciplinas: number;
  progresso: number;
  status: string;
}

export interface Disciplina {
  id: number;
  curso_id: number;
  nome: string;
  professor: string | null;
}

export interface DisciplinaCreate {
  curso_id: number;
  nome: string;
  professor?: string | null;
}

export interface DisciplinaProgresso {
  disciplina_id: number;
  curso_id: number;
  nome: string;
  professor: string | null;
  total_temas: number;
  temas_concluidos: number;
  progresso: number;
  status: string;
}

export interface Tema {
  id: number;
  disciplina_id: number;
  nome: string;
  concluido: boolean;
}

export interface TemaCreate {
  disciplina_id: number;
  nome: string;
  concluido?: boolean;
}

export interface Trabalho {
  id: number;
  disciplina_id: number;
  nome: string;
  data_entrega: string;
  descricao: string | null;
  horario: string | null;
  entregue: boolean;
  temas: Tema[];
}

export interface TrabalhoCreate {
  disciplina_id: number;
  nome: string;
  data_entrega: string;
  descricao?: string | null;
  horario?: string | null;
  entregue?: boolean;
  tema_ids?: number[];
}

export interface Prova {
  id: number;
  disciplina_id: number;
  nome: string;
  data_realizacao: string;
  descricao: string | null;
  horario: string | null;
  concluida: boolean;
  temas: Tema[];
}

export interface ProvaCreate {
  disciplina_id: number;
  nome: string;
  data_realizacao: string;
  descricao?: string | null;
  horario?: string | null;
  concluida?: boolean;
  tema_ids?: number[];
}

export interface ItemSemanal {
  id: number;
  perfil_id: number;
  titulo: string;
  dia_semana: DiaSemana;
  horario: string | null;
  observacoes: string | null;
  concluido: boolean;
}

export interface ItemSemanalCreate {
  perfil_id: number;
  titulo: string;
  dia_semana: DiaSemana;
  horario?: string | null;
  observacoes?: string | null;
  concluido?: boolean;
}
