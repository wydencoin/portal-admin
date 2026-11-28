// Chamadas do Portal Administrativo. Cada função usa a API real, ou os mocks quando VITE_USAR_MOCK=true.
// Rotas marcadas com (proposta) ainda não estão no openapi.yaml — combine com a equipe da API.
import { api, atraso, ErroApi } from "../lib/api";
import { config } from "../lib/config";
import * as mock from "../mocks/dados";
import type {
  AcaoEsg, Beneficio, Extracao, NovaAcaoEsg, NovoBeneficio, Parceiro, Participacao, PreviaExtracao,
  Regra, ResumoAdmin, UsoConfirmado, Usuario, VerificacaoVoucher,
} from "../types/dominio";

const json = (corpo: unknown) => JSON.stringify(corpo);

/* ---------- Usuário ---------- */

/** GET /admin/me (proposta) — nome, perfil (admin ou confirmador) e setor */
export function obterUsuario(): Promise<Usuario> {
  return config.usarMock ? atraso(mock.usuario) : api("/admin/me");
}

/* ---------- Benefícios ---------- */

/** GET /admin/beneficios (proposta) — inclui inativos */
export function listarBeneficios(): Promise<Beneficio[]> {
  return config.usarMock ? atraso(mock.beneficios) : api("/admin/beneficios");
}

/** GET /admin/parceiros (proposta) */
export function listarParceiros(): Promise<Parceiro[]> {
  return config.usarMock ? atraso(mock.parceiros) : api("/admin/parceiros");
}

/** GET /admin/resumo (proposta) */
export function obterResumo(): Promise<ResumoAdmin> {
  return config.usarMock ? atraso(mock.resumo) : api("/admin/resumo");
}

/** POST /admin/beneficios (novo) ou PUT /admin/beneficios/:id (proposta) */
export async function salvarBeneficio(dados: NovoBeneficio, id?: number): Promise<Beneficio> {
  if (!config.usarMock) {
    return id ? api(`/admin/beneficios/${id}`, { method: "PUT", body: json(dados) }) : api("/admin/beneficios", { method: "POST", body: json(dados) });
  }
  const parceiro = mock.parceiros.find((p) => p.id === dados.parceiroId)?.nome ?? "";
  if (id) {
    const b = mock.beneficios.find((x) => x.id === id)!;
    const usados = b.quantidadeTotal !== null && b.quantidadeRestante !== null ? b.quantidadeTotal - b.quantidadeRestante : 0;
    Object.assign(b, dados, { parceiro, quantidadeRestante: dados.quantidadeTotal === null ? null : Math.max(0, dados.quantidadeTotal - usados) });
    return atraso(b);
  }
  const novo: Beneficio = { ...dados, id: Date.now(), parceiro, quantidadeRestante: dados.quantidadeTotal };
  mock.beneficios.push(novo);
  return atraso(novo);
}

/** PATCH /admin/beneficios/:id (proposta) — liga/desliga no catálogo */
export async function definirAtivo(id: number, ativo: boolean): Promise<void> {
  if (!config.usarMock) return api(`/admin/beneficios/${id}`, { method: "PATCH", body: json({ ativo }) });
  mock.beneficios.find((b) => b.id === id)!.ativo = ativo;
  await atraso(null, 150);
}

/* ---------- Importar indicadores ---------- */

/** GET /admin/extracoes (proposta) — mais recentes primeiro */
export function listarExtracoes(): Promise<Extracao[]> {
  return config.usarMock ? atraso(mock.extracoes) : api("/admin/extracoes");
}

/** POST /admin/extracoes (multipart) — a API importa e o motor calcula */
export async function enviarPlanilha(arquivo: File): Promise<Extracao> {
  if (!config.usarMock) {
    const corpo = new FormData();
    corpo.append("arquivo", arquivo);
    return api("/admin/extracoes", { method: "POST", body: corpo });
  }
  const atual = mock.extracoes.find((e) => e.status === "calculada");
  if (atual) {
    atual.arquivo = arquivo.name;
    atual.criadaEm = new Date().toISOString();
    return atraso(atual, 800);
  }
  const nova: Extracao = { id: Date.now(), arquivo: arquivo.name, dataReferencia: new Date().toISOString(), criadaEm: new Date().toISOString(), status: "calculada", totalWc: mock.previa.totalWc, erro: null };
  mock.extracoes.unshift(nova);
  mock.previa.extracaoId = nova.id;
  return atraso(nova, 800);
}

/** GET /admin/extracoes/:id/previa (proposta) */
export function obterPrevia(id: number): Promise<PreviaExtracao> {
  return config.usarMock ? atraso({ ...mock.previa, extracaoId: id }) : api(`/admin/extracoes/${id}/previa`);
}

/** POST /admin/extracoes/:id/aprovar — a API envia as emissões para a blockchain */
export async function aprovarExtracao(id: number): Promise<void> {
  if (!config.usarMock) return api(`/admin/extracoes/${id}/aprovar`, { method: "POST" });
  const e = mock.extracoes.find((x) => x.id === id);
  if (e) e.status = "emitida";
  await atraso(null, 900);
}

/** DELETE /admin/extracoes/:id (proposta) — descarta uma extração ainda não aprovada */
export async function descartarExtracao(id: number): Promise<void> {
  if (!config.usarMock) return api(`/admin/extracoes/${id}`, { method: "DELETE" });
  const i = mock.extracoes.findIndex((x) => x.id === id);
  if (i >= 0) mock.extracoes.splice(i, 1);
  await atraso(null);
}

/* ---------- Confirmar uso ---------- */

/** GET /resgates/verificar/:codigo (proposta) — confere o voucher sem usá-lo */
export async function verificarVoucher(codigo: string): Promise<VerificacaoVoucher> {
  const c = codigo.trim().toUpperCase();
  if (!config.usarMock) return api(`/resgates/verificar/${encodeURIComponent(c)}`);
  const v = mock.vouchers[c];
  await atraso(null, 300);
  if (!v) return { valido: false, motivo: "nao_encontrado", detalhe: "Confira as 8 letras e números." };
  if (v.status === "UTILIZADO") return { valido: false, motivo: "utilizado", detalhe: `Usado em ${new Date(v.usadoEm!).toLocaleString("pt-BR")}.` };
  if (v.status === "EXPIRADO") return { valido: false, motivo: "expirado", detalhe: `Venceu em ${new Date(v.expiraEm).toLocaleDateString("pt-BR")}. As moedas voltaram ao aluno.` };
  if (v.status === "CANCELADO") return { valido: false, motivo: "cancelado", detalhe: "O aluno cancelou este voucher." };
  if (v.confirmador !== "Cantina" && mock.usuario.perfil === "confirmador") return { valido: false, motivo: "outro_confirmador", detalhe: `Este voucher é confirmado por: ${v.confirmador}.` };
  return { valido: true, resgate: { codigoVoucher: c, beneficioNome: v.beneficioNome, matricula: v.matricula, criadoEm: v.criadoEm, expiraEm: v.expiraEm, confirmador: v.confirmador } };
}

/** POST /resgates/confirmar — queima as moedas reservadas; 404 = código inválido ou expirado */
export async function confirmarUso(codigo: string): Promise<UsoConfirmado> {
  const c = codigo.trim().toUpperCase();
  if (!config.usarMock) return api("/resgates/confirmar", { method: "POST", body: json({ codigoVoucher: c }) });
  const v = mock.vouchers[c];
  if (!v || v.status !== "RESGATADO") throw new ErroApi(404, "Código inválido ou expirado.");
  v.status = "UTILIZADO";
  v.usadoEm = new Date().toISOString();
  const uso: UsoConfirmado = { codigoVoucher: c, beneficioNome: v.beneficioNome, matricula: v.matricula, confirmadoEm: v.usadoEm };
  mock.confirmadosHoje.unshift(uso);
  return atraso(uso, 500);
}

/** GET /resgates/confirmados?periodo=hoje (proposta) — do confirmador logado */
export function listarConfirmadosHoje(): Promise<UsoConfirmado[]> {
  return config.usarMock ? atraso(mock.confirmadosHoje) : api("/resgates/confirmados?periodo=hoje");
}

/* ---------- Ações ESG ---------- */

/** GET /admin/acoes-esg (proposta) */
export function listarAcoesEsg(): Promise<AcaoEsg[]> {
  return config.usarMock ? atraso(mock.acoesEsg) : api("/admin/acoes-esg");
}

/** POST /admin/acoes-esg (proposta) */
export async function criarAcaoEsg(dados: NovaAcaoEsg): Promise<AcaoEsg> {
  if (!config.usarMock) return api("/admin/acoes-esg", { method: "POST", body: json(dados) });
  const nova: AcaoEsg = { ...dados, id: Date.now(), pendentes: 0 };
  mock.acoesEsg.push(nova);
  mock.participacoes[nova.id] = [];
  return atraso(nova);
}

/** GET /admin/acoes-esg/:id/participacoes (proposta) */
export function listarParticipacoes(acaoId: number): Promise<Participacao[]> {
  return config.usarMock ? atraso(mock.participacoes[acaoId] ?? []) : api(`/admin/acoes-esg/${acaoId}/participacoes`);
}

/** POST /admin/acoes-esg/:id/validar — corpo { matriculas, aprovar } (formato a combinar) */
export async function validarParticipacoes(acaoId: number, matriculas: string[], aprovar: boolean): Promise<void> {
  if (!config.usarMock) return api(`/admin/acoes-esg/${acaoId}/validar`, { method: "POST", body: json({ matriculas, aprovar }) });
  for (const p of mock.participacoes[acaoId] ?? []) if (matriculas.includes(p.matricula)) p.status = aprovar ? "validada" : "recusada";
  const acao = mock.acoesEsg.find((a) => a.id === acaoId);
  if (acao) acao.pendentes = (mock.participacoes[acaoId] ?? []).filter((p) => p.status === "pendente").length;
  await atraso(null, 400);
}

/* ---------- Regras ---------- */

/** GET /regras (proposta) — todas, inclusive inativas */
export function listarRegras(): Promise<Regra[]> {
  return config.usarMock ? atraso(mock.regras) : api("/admin/regras");
}

/** PUT /admin/regras (proposta) — valem a partir do próximo ciclo */
export async function salvarRegras(regras: Pick<Regra, "codigo" | "valorWc" | "ativa">[]): Promise<void> {
  if (!config.usarMock) return api("/admin/regras", { method: "PUT", body: json(regras) });
  for (const r of regras) Object.assign(mock.regras.find((x) => x.codigo === r.codigo)!, r);
  await atraso(null, 400);
}
