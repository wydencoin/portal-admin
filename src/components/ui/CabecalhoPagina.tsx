import type { ReactNode } from "react";

/** Título da página, descrição e ações à direita. */
export function CabecalhoPagina({ titulo, descricao, acoes }: { titulo: string; descricao?: ReactNode; acoes?: ReactNode }) {
  return (
    <div className="cabecalho-pagina">
      <div className="cabecalho-pagina__texto">
        <h1>{titulo}</h1>
        {descricao && <p>{descricao}</p>}
      </div>
      {acoes && <div className="linha">{acoes}</div>}
    </div>
  );
}
