// Tipos do domínio, espelhando o banco (database/supabase/migrations) em camelCase.
// Combine com a equipe da API o formato final das respostas (openapi.yaml ainda é rascunho).

export type PerfilUsuario = "admin" | "confirmador";
export type ConfirmadorTipo = "cantina" | "financeiro" | "mentor" | "evento" | "admin" | "parceiro";
export type StatusResgate = "RESGATADO" | "UTILIZADO" | "CANCELADO" | "EXPIRADO";
export type Eixo = "ACADEMICO" | "ESG";
export type Frequencia = "CICLO" | "EVENTO" | "SEMESTRE";
export type StatusExtracao = "importada" | "calculada" | "aprovada" | "emitida" | "erro";

export type Usuario = { nome: string; perfil: PerfilUsuario; setor: string; campus: string };

export type Parceiro = { id: number; nome: string };

export type Beneficio = {
  id: number;
  nome: string;
  descricao: string | null;
  precoWc: number;
  quantidadeTotal: number | null;
  quantidadeRestante: number | null;
  limitePorAlunoMes: number | null;
  validadeDias: number;
  parceiroId: number;
  parceiro: string;
  confirmadorTipo: ConfirmadorTipo;
  ativo: boolean;
};

export type NovoBeneficio = Omit<Beneficio, "id" | "parceiro" | "quantidadeRestante">;

export type ResumoAdmin = { vouchersAtivos: number };

export type Extracao = {
  id: number;
  arquivo: string;
  dataReferencia: string;
  criadaEm: string;
  status: StatusExtracao;
  totalWc: number | null;
  erro: string | null;
};

export type PreviaExtracao = {
  extracaoId: number;
  ciclo: string;
  linhasLidas: number;
  alunos: number;
  linhasIgnoradas: { linha: number; matricula: string; motivo: string }[];
  porRegra: { regra: string; descricao: string; alunos: number; valorWc: number }[];
  totalEmissoes: number;
  totalWc: number;
};

export type VerificacaoVoucher =
  | { valido: true; resgate: { codigoVoucher: string; beneficioNome: string; matricula: string; criadoEm: string; expiraEm: string; confirmador: string } }
  | { valido: false; motivo: "nao_encontrado" | "utilizado" | "expirado" | "cancelado" | "outro_confirmador"; detalhe: string };

export type UsoConfirmado = { codigoVoucher: string; beneficioNome: string; matricula: string; confirmadoEm: string };

export type Regra = {
  codigo: string;
  descricao: string;
  eixo: Eixo;
  frequencia: Frequencia;
  valorWc: number;
  ativa: boolean;
};

export type AcaoEsg = {
  id: number;
  nome: string;
  ods: number[];
  regraCodigo: string;
  dataAcao: string;
  organizador: string | null;
  pendentes: number;
};

export type NovaAcaoEsg = Omit<AcaoEsg, "id" | "pendentes">;

export type Participacao = {
  matricula: string;
  evidencia: string | null;
  status: "pendente" | "validada" | "recusada";
};
