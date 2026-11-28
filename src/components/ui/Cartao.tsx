import type { HTMLAttributes, ReactNode } from "react";

type Props = HTMLAttributes<HTMLElement> & {
  como?: "section" | "article" | "div" | "aside";
  semEspaco?: boolean;
  tom?: "destaque" | "erro";
  children: ReactNode;
};

/** Superfície branca com borda e cantos arredondados. */
export function Cartao({ como: Tag = "section", semEspaco, tom, className, children, ...resto }: Props) {
  const c = ["cartao", semEspaco && "cartao--sem-espaco", tom && `cartao--${tom}`, className].filter(Boolean).join(" ");
  return <Tag className={c} {...resto}>{children}</Tag>;
}
