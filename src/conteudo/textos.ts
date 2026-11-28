import type { ConfirmadorTipo, Frequencia, StatusExtracao } from "../types/dominio";

export const nomeConfirmador: Record<ConfirmadorTipo, string> = {
  cantina: "Cantina",
  financeiro: "Financeiro",
  mentor: "Mentor",
  evento: "Evento",
  admin: "Admin",
  parceiro: "Parceiro",
};

export const nomeFrequencia: Record<Frequencia, string> = {
  CICLO: "A cada ciclo de 15 dias",
  EVENTO: "Por evento (simulado ou ação)",
  SEMESTRE: "Por semestre",
};

export const statusExtracao: Record<StatusExtracao, { texto: string; tom: "sucesso" | "alerta" | "erro" | "info" | "neutro" }> = {
  importada: { texto: "Importada", tom: "neutro" },
  calculada: { texto: "Aguardando aprovação", tom: "alerta" },
  aprovada: { texto: "Aprovada", tom: "sucesso" },
  emitida: { texto: "Emitida", tom: "info" },
  erro: { texto: "Erro", tom: "erro" },
};
