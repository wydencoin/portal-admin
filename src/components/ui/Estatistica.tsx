import type { ReactNode } from "react";
import { Cartao } from "./Cartao";

/** Cartão com um número em destaque. */
export function Estatistica({ rotulo, valor, nota, corValor }: { rotulo: string; valor: ReactNode; nota?: ReactNode; corValor?: string }) {
  return (
    <Cartao como="div" className="estatistica">
      <span className="estatistica__rotulo">{rotulo}</span>
      <span className="estatistica__valor" style={corValor ? { color: corValor } : undefined}>{valor}</span>
      {nota && <span className="estatistica__nota">{nota}</span>}
    </Cartao>
  );
}
