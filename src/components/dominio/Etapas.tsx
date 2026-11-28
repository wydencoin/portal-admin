import { Icone } from "../ui";
import "./dominio.css";

/** Indicador de etapas numeradas. `atual` começa em 0; use etapas.length para "tudo concluído". */
export function Etapas({ etapas, atual }: { etapas: string[]; atual: number }) {
  return (
    <ol className="etapas cartao" aria-label="Etapas">
      {etapas.map((e, i) => {
        const estado = i < atual ? "feita" : i === atual ? "atual" : "futura";
        return (
          <li key={e} className={`etapa etapa--${estado}`} aria-current={estado === "atual" ? "step" : undefined}>
            <span className="etapa__marca">{estado === "feita" ? <Icone nome="ok" /> : i + 1}</span>
            {e}
            {estado === "feita" && <span className="sr-only"> (concluída)</span>}
          </li>
        );
      })}
    </ol>
  );
}
