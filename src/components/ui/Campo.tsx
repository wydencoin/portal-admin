import { useId, type ReactNode, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

type Base = { rotulo: string; dica?: string; erro?: string; rotuloOculto?: boolean };

function Moldura({ id, rotulo, dica, erro, rotuloOculto, children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className="campo">
      <label htmlFor={id} className={rotuloOculto ? "sr-only" : "campo__rotulo"}>{rotulo}</label>
      {children}
      {dica && <span className="campo__dica" id={`${id}-dica`}>{dica}</span>}
      {erro && <span className="campo__erro" id={`${id}-erro`}>{erro}</span>}
    </div>
  );
}

function descritoPor(id: string, dica?: string, erro?: string) {
  return [dica && `${id}-dica`, erro && `${id}-erro`].filter(Boolean).join(" ") || undefined;
}

/** Campo de texto com rótulo. */
export function Campo({ rotulo, dica, erro, rotuloOculto, className, ...resto }: Base & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Moldura id={id} rotulo={rotulo} dica={dica} erro={erro} rotuloOculto={rotuloOculto}>
      <input id={id} className={["entrada", className].filter(Boolean).join(" ")} aria-invalid={erro ? true : undefined}
        aria-describedby={descritoPor(id, dica, erro)} {...resto} />
    </Moldura>
  );
}

/** Lista de opções com rótulo. */
export function CampoSelecao({ rotulo, dica, erro, opcoes, ...resto }: Base & SelectHTMLAttributes<HTMLSelectElement> & { opcoes: { valor: string; texto: string }[] }) {
  const id = useId();
  return (
    <Moldura id={id} rotulo={rotulo} dica={dica} erro={erro}>
      <select id={id} className="entrada" aria-describedby={descritoPor(id, dica, erro)} {...resto}>
        {opcoes.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
      </select>
    </Moldura>
  );
}

/** Texto longo com rótulo. */
export function CampoTexto({ rotulo, dica, erro, ...resto }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Moldura id={id} rotulo={rotulo} dica={dica} erro={erro}>
      <textarea id={id} className="entrada" aria-describedby={descritoPor(id, dica, erro)} {...resto} />
    </Moldura>
  );
}
