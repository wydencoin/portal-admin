import { useRef, type KeyboardEvent } from "react";

/** Abas acessíveis (setas do teclado trocam de aba). O conteúdo fica com quem usa. */
export function Abas<T extends string>({ abas, valor, aoMudar, rotulo, idPainel }: {
  abas: { valor: T; texto: string }[]; valor: T; aoMudar: (v: T) => void; rotulo: string; idPainel: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  function teclado(e: KeyboardEvent, i: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const prox = (i + (e.key === "ArrowRight" ? 1 : -1) + abas.length) % abas.length;
    aoMudar(abas[prox].valor);
    refs.current[prox]?.focus();
  }
  return (
    <div className="abas" role="tablist" aria-label={rotulo}>
      {abas.map((a, i) => (
        <button key={a.valor} ref={(el) => { refs.current[i] = el; }} type="button" role="tab" className="aba"
          aria-selected={a.valor === valor} aria-controls={idPainel} tabIndex={a.valor === valor ? 0 : -1}
          onClick={() => aoMudar(a.valor)} onKeyDown={(e) => teclado(e, i)}>
          {a.texto}
        </button>
      ))}
    </div>
  );
}
