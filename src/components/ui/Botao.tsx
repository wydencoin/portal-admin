import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { Icone, type NomeIcone } from "./Icone";

type Variante = "primario" | "secundario" | "perigo" | "fantasma";

type Comum = {
  variante?: Variante;
  icone?: NomeIcone;
  bloco?: boolean;
  grande?: boolean;
  children: ReactNode;
};

function classes(v: Variante, bloco?: boolean, grande?: boolean, extra?: string) {
  return ["botao", `botao--${v}`, bloco && "botao--bloco", grande && "botao--grande", extra].filter(Boolean).join(" ");
}

/** Botão padrão. */
export function Botao({ variante = "primario", icone, bloco, grande, children, className, type = "button", ...resto }:
  Comum & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={classes(variante, bloco, grande, className)} {...resto}>
      {icone && <Icone nome={icone} />}
      {children}
    </button>
  );
}

/** Link com aparência de botão (navegação interna). */
export function BotaoLink({ variante = "primario", icone, bloco, grande, children, para }: Comum & { para: string }) {
  return (
    <Link to={para} className={classes(variante, bloco, grande)}>
      {icone && <Icone nome={icone} />}
      {children}
    </Link>
  );
}
