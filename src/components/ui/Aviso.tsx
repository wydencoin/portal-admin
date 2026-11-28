import type { ReactNode } from "react";
import { Icone, type NomeIcone } from "./Icone";

type Tom = "info" | "alerta" | "sucesso" | "erro";
const iconePorTom: Record<Tom, NomeIcone> = { info: "info", alerta: "alerta", sucesso: "ok", erro: "alerta" };

/** Caixa de mensagem contextual. */
export function Aviso({ tom = "info", children }: { tom?: Tom; children: ReactNode }) {
  return (
    <div className={`aviso aviso--${tom}`} role={tom === "erro" ? "alert" : undefined}>
      <Icone nome={iconePorTom[tom]} tamanho={20} />
      <div>{children}</div>
    </div>
  );
}
