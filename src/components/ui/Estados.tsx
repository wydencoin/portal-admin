import { Aviso } from "./Aviso";
import type { ReactNode } from "react";
import { Botao } from "./Botao";

/** Placeholder enquanto os dados carregam. */
export function Carregando({ linhas = 3 }: { linhas?: number }) {
  return (
    <div className="pilha" aria-busy="true" aria-live="polite">
      <span className="sr-only">Carregando…</span>
      {Array.from({ length: linhas }, (_, i) => <div key={i} className="esqueleto" />)}
    </div>
  );
}

/** Mensagem de erro de carregamento com botão para tentar de novo. */
export function ErroCarga({ erro, tentarDeNovo }: { erro: Error; tentarDeNovo?: () => void }) {
  return (
    <Aviso tom="erro">
      <div className="pilha pilha--sm">
        <span><b>Não foi possível carregar.</b> {erro.message}</span>
        {tentarDeNovo && <div><Botao variante="secundario" onClick={tentarDeNovo}>Tentar de novo</Botao></div>}
      </div>
    </Aviso>
  );
}

/** Lista vazia. */
export function Vazio({ children }: { children: ReactNode }) {
  return <p className="estado">{children}</p>;
}
