import type { ReactNode } from "react";

export type TomSelo = "sucesso" | "alerta" | "erro" | "info" | "neutro";

/** Etiqueta curta de status. */
export function Selo({ tom = "neutro", children }: { tom?: TomSelo; children: ReactNode }) {
  return <span className={`selo selo--${tom}`}>{children}</span>;
}
