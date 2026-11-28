/** Barra fina de progresso (ex.: estoque restante). */
export function BarraProgresso({ porcentagem, tom }: { porcentagem: number; tom?: "alerta" | "erro" }) {
  const p = Math.max(0, Math.min(100, porcentagem));
  return (
    <div className={`barra${tom ? ` barra--${tom}` : ""}`} aria-hidden="true">
      <div className="barra__preenchido" style={{ width: `${p}%` }} />
    </div>
  );
}
