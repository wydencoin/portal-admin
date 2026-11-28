// Dados de exemplo (VITE_USAR_MOCK=true). Valores das regras e benefícios vêm do seed.sql;
// a prévia soma os 2.180 WC do ciclo citado no LEIA-ME. Matrículas são as de teste.
import type { AcaoEsg, Beneficio, Extracao, Parceiro, Participacao, PreviaExtracao, Regra, UsoConfirmado, Usuario } from "../types/dominio";

const DIA = 86_400_000;
const dias = (n: number) => new Date(Date.now() + n * DIA).toISOString();

export const usuario: Usuario = { nome: "Coordenação", perfil: "admin", setor: "Coordenação", campus: "FACI Wyden — Belém" };

export const parceiros: Parceiro[] = [
  { id: 1, nome: "Cantina" },
  { id: 2, nome: "Financeiro" },
  { id: 3, nome: "Coordenação" },
];

export const beneficios: Beneficio[] = [
  { id: 1, nome: "Voucher de 20% na cantina", descricao: "20% de desconto em um lanche na cantina do campus.", precoWc: 100, quantidadeTotal: 30, quantidadeRestante: 18, limitePorAlunoMes: 2, validadeDias: 15, parceiroId: 1, parceiro: "Cantina", confirmadorTipo: "cantina", ativo: true },
  { id: 2, nome: "Mentoria de 1 hora", descricao: "Uma hora de mentoria com um professor ou profissional convidado.", precoWc: 200, quantidadeTotal: null, quantidadeRestante: null, limitePorAlunoMes: 1, validadeDias: 30, parceiroId: 3, parceiro: "Coordenação", confirmadorTipo: "mentor", ativo: true },
  { id: 3, nome: "Desconto em ingresso de cinema", descricao: "Desconto em um ingresso no cinema parceiro.", precoWc: 250, quantidadeTotal: 20, quantidadeRestante: 4, limitePorAlunoMes: 1, validadeDias: 30, parceiroId: 3, parceiro: "Coordenação", confirmadorTipo: "parceiro", ativo: true },
  { id: 4, nome: "Kit agenda, caneta e brindes", descricao: "Kit com agenda, caneta e brindes da Wyden.", precoWc: 300, quantidadeTotal: 25, quantidadeRestante: 25, limitePorAlunoMes: 1, validadeDias: 30, parceiroId: 3, parceiro: "Coordenação", confirmadorTipo: "admin", ativo: true },
  { id: 5, nome: "Voucher de 100% no AWS Community Day", descricao: "Ingresso gratuito para o AWS Community Day.", precoWc: 400, quantidadeTotal: 10, quantidadeRestante: 0, limitePorAlunoMes: 1, validadeDias: 60, parceiroId: 3, parceiro: "Coordenação", confirmadorTipo: "evento", ativo: true },
  { id: 6, nome: "Desconto na mensalidade (não bolsistas)", descricao: "Desconto em uma mensalidade. Válido para alunos não bolsistas.", precoWc: 800, quantidadeTotal: 5, quantidadeRestante: 5, limitePorAlunoMes: 1, validadeDias: 60, parceiroId: 2, parceiro: "Financeiro", confirmadorTipo: "financeiro", ativo: true },
];

export const resumo = { vouchersAtivos: 23 };

export const extracoes: Extracao[] = [
  { id: 14, arquivo: "indicadores_quinzena_atual.xlsx", dataReferencia: dias(-2), criadaEm: dias(0), status: "calculada", totalWc: 2180, erro: null },
  { id: 13, arquivo: "indicadores_quinzena_anterior.xlsx", dataReferencia: dias(-17), criadaEm: dias(-16), status: "emitida", totalWc: 1960, erro: null },
  { id: 12, arquivo: "indicadores_v2.xlsx", dataReferencia: dias(-32), criadaEm: dias(-31), status: "emitida", totalWc: 2040, erro: null },
  { id: 11, arquivo: "indicadores_v1.xlsx", dataReferencia: dias(-32), criadaEm: dias(-31), status: "erro", totalWc: null, erro: "Coluna DT_ULT_ACESSO_SAVA ausente" },
];

export const previa: PreviaExtracao = {
  extracaoId: 14,
  ciclo: "Último ciclo de 15 dias",
  linhasLidas: 37,
  alunos: 34,
  linhasIgnoradas: [
    { linha: 12, matricula: "TESTE0912", motivo: "Matrícula não cadastrada" },
    { linha: 25, matricula: "TESTE0977", motivo: "Matrícula não cadastrada" },
    { linha: 31, matricula: "TESTE0983", motivo: "Matrícula não cadastrada" },
  ],
  porRegra: [
    { regra: "SIA_15D", descricao: "Acessou o SIA nos últimos 15 dias", alunos: 30, valorWc: 20 },
    { regra: "SAVA_15D", descricao: "Acessou o ambiente virtual nos últimos 15 dias", alunos: 28, valorWc: 20 },
    { regra: "PRES_100", descricao: "Presença de 100% nas últimas 2 semanas", alunos: 12, valorWc: 40 },
    { regra: "PRES_60", descricao: "Presença entre 60% e 99%", alunos: 9, valorWc: 20 },
    { regra: "DIG_ESTUDO", descricao: "Aluno digital acessou o ambiente virtual", alunos: 9, valorWc: 40 },
  ],
  totalEmissoes: 88,
  totalWc: 2180,
};

/** Vouchers que existem no mock, para a tela Confirmar uso. */
export const vouchers: Record<string, { beneficioNome: string; matricula: string; criadoEm: string; expiraEm: string; status: "RESGATADO" | "UTILIZADO" | "EXPIRADO" | "CANCELADO"; confirmador: string; usadoEm?: string }> = {
  A3F9C21E: { beneficioNome: "Voucher de 20% na cantina", matricula: "TESTE0001", criadoEm: dias(-4), expiraEm: dias(11), status: "RESGATADO", confirmador: "Cantina" },
  C81F09AA: { beneficioNome: "Voucher de 20% na cantina", matricula: "TESTE0001", criadoEm: dias(-30), expiraEm: dias(-15), status: "UTILIZADO", confirmador: "Cantina", usadoEm: dias(-24) },
  "9A3C55E0": { beneficioNome: "Mentoria de 1 hora", matricula: "TESTE0001", criadoEm: dias(-78), expiraEm: dias(-48), status: "EXPIRADO", confirmador: "Mentor" },
  "7KQ2M9XD": { beneficioNome: "Desconto na mensalidade (não bolsistas)", matricula: "TESTE0002", criadoEm: dias(-3), expiraEm: dias(57), status: "RESGATADO", confirmador: "Financeiro" },
};

export const confirmadosHoje: UsoConfirmado[] = [
  { codigoVoucher: "E1B7704C", beneficioNome: "Voucher de 20% na cantina", matricula: "TESTE0187", confirmadoEm: new Date(new Date().setHours(11, 48)).toISOString() },
  { codigoVoucher: "3CF09A21", beneficioNome: "Voucher de 20% na cantina", matricula: "TESTE0042", confirmadoEm: new Date(new Date().setHours(10, 15)).toISOString() },
];

export const regras: Regra[] = [
  { codigo: "SIA_15D", descricao: "Acessou o SIA nos últimos 15 dias", eixo: "ACADEMICO", frequencia: "CICLO", valorWc: 20, ativa: true },
  { codigo: "SAVA_15D", descricao: "Acessou o ambiente virtual nos últimos 15 dias", eixo: "ACADEMICO", frequencia: "CICLO", valorWc: 20, ativa: true },
  { codigo: "PRES_100", descricao: "Presença de 100% nas últimas 2 semanas", eixo: "ACADEMICO", frequencia: "CICLO", valorWc: 40, ativa: true },
  { codigo: "PRES_60", descricao: "Presença entre 60% e 99% nas últimas 2 semanas", eixo: "ACADEMICO", frequencia: "CICLO", valorWc: 20, ativa: true },
  { codigo: "DIG_ESTUDO", descricao: "Aluno digital acessou o ambiente virtual em 15 dias", eixo: "ACADEMICO", frequencia: "CICLO", valorWc: 40, ativa: true },
  { codigo: "VOLTOU", descricao: "Estava há mais de 30 dias sem acesso e voltou", eixo: "ACADEMICO", frequencia: "CICLO", valorWc: 50, ativa: true },
  { codigo: "PRES_SUBIU", descricao: "Subiu de faixa de presença em relação ao ciclo anterior", eixo: "ACADEMICO", frequencia: "CICLO", valorWc: 20, ativa: true },
  { codigo: "SIM_FEZ", descricao: "Fez o simulado", eixo: "ACADEMICO", frequencia: "EVENTO", valorWc: 100, ativa: true },
  { codigo: "SIM_PARCIAL", descricao: "Fez parte do simulado", eixo: "ACADEMICO", frequencia: "EVENTO", valorWc: 50, ativa: true },
  { codigo: "CR_9", descricao: "CR do período anterior a partir de 9", eixo: "ACADEMICO", frequencia: "SEMESTRE", valorWc: 150, ativa: true },
  { codigo: "CR_8", descricao: "CR do período anterior de 8 a 8,99", eixo: "ACADEMICO", frequencia: "SEMESTRE", valorWc: 100, ativa: true },
  { codigo: "CR_7", descricao: "CR do período anterior de 7 a 7,99", eixo: "ACADEMICO", frequencia: "SEMESTRE", valorWc: 50, ativa: true },
  // Exemplo: o seed ainda não tem regra ESG. Valor a definir pela equipe.
  { codigo: "ESG_ACAO", descricao: "Participação validada em ação socioambiental", eixo: "ESG", frequencia: "EVENTO", valorWc: 60, ativa: true },
];

export const acoesEsg: AcaoEsg[] = [
  { id: 1, nome: "Mutirão de coleta seletiva", ods: [11, 12], regraCodigo: "ESG_ACAO", dataAcao: dias(-10), organizador: "Coordenação", pendentes: 4 },
  { id: 2, nome: "Plantio de mudas no campus", ods: [13, 15], regraCodigo: "ESG_ACAO", dataAcao: dias(4), organizador: "Coordenação", pendentes: 0 },
  { id: 3, nome: "Campanha de doação de alimentos", ods: [2], regraCodigo: "ESG_ACAO", dataAcao: dias(11), organizador: "Coordenação", pendentes: 0 },
];

export const participacoes: Record<number, Participacao[]> = {
  1: [
    { matricula: "TESTE0001", evidencia: "Check-in por QR", status: "pendente" },
    { matricula: "TESTE0002", evidencia: "Check-in por QR", status: "pendente" },
    { matricula: "TESTE0014", evidencia: "Foto enviada", status: "pendente" },
    { matricula: "TESTE0027", evidencia: "Check-in por QR", status: "pendente" },
    { matricula: "TESTE0009", evidencia: "Check-in por QR", status: "validada" },
    { matricula: "TESTE0031", evidencia: null, status: "recusada" },
  ],
  2: [],
  3: [],
};
