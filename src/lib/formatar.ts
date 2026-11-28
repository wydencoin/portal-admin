const numero = new Intl.NumberFormat("pt-BR");
const data = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "America/Belem" });
const dataCurta = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Belem" });
const hora = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Belem" });

/** 2180 → "2.180 WC" */
export function formatarWc(v: number, comSinal = false): string {
  const s = numero.format(Math.abs(v));
  const sinal = v < 0 ? "−" : comSinal ? "+" : "";
  return `${sinal}${s} WC`;
}

export function formatarNumero(v: number): string {
  return numero.format(v);
}

/** ISO → "15/11/2026" */
export function formatarData(iso: string): string {
  return data.format(new Date(iso));
}

/** ISO → "15/11" */
export function formatarDataCurta(iso: string): string {
  return dataCurta.format(new Date(iso));
}

/** ISO → "14:32" */
export function formatarHora(iso: string): string {
  return hora.format(new Date(iso));
}

/** Dias inteiros de hoje até a data (0 se já passou). */
export function diasAte(iso: string, hoje = new Date()): number {
  return Math.max(0, Math.ceil((new Date(iso).getTime() - hoje.getTime()) / 86_400_000));
}

/** Esconde a matrícula: "TESTE0001" → "••••0001" */
export function mascararMatricula(m: string): string {
  return `••••${m.slice(-4)}`;
}
