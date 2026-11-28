/** Símbolo da WydenCoin (moeda dourada com W). */
export function Moeda({ tamanho = 20 }: { tamanho?: number }) {
  return (
    <svg aria-hidden="true" width={tamanho} height={tamanho} viewBox="0 0 24 24" style={{ flex: "none" }}>
      <circle cx="12" cy="12" r="10" fill="var(--cor-moeda)" />
      <circle cx="12" cy="12" r="6.5" fill="none" stroke="var(--cor-moeda-escura)" strokeWidth="1.6" />
      <path d="M9 9.5l1.3 5 1.7-4 1.7 4 1.3-5" fill="none" stroke="var(--cor-moeda-escura)" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}
