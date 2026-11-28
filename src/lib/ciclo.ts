// Ciclos de emissão: 1 a 15 e 16 ao fim do mês. A emissão sai no dia seguinte ao fim do ciclo.
const meses = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

export type Ciclo = { inicio: Date; fim: Date; proximaEmissao: Date; texto: string; textoEmissao: string };

export function cicloAtual(hoje = new Date()): Ciclo {
  const a = hoje.getFullYear();
  const m = hoje.getMonth();
  const primeiraQuinzena = hoje.getDate() <= 15;
  const inicio = new Date(a, m, primeiraQuinzena ? 1 : 16);
  const fim = primeiraQuinzena ? new Date(a, m, 15) : new Date(a, m + 1, 0);
  const proximaEmissao = new Date(fim.getFullYear(), fim.getMonth(), fim.getDate() + 1);
  const dia = (d: Date) => (d.getDate() === 1 ? "1º" : String(d.getDate()));
  return {
    inicio,
    fim,
    proximaEmissao,
    texto: `${inicio.getDate()} a ${fim.getDate()} de ${meses[m]}`,
    textoEmissao: `${dia(proximaEmissao)} de ${meses[proximaEmissao.getMonth()]}`,
  };
}
