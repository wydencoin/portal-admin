import { Moeda } from "./Moeda";
import { formatarWc } from "../../lib/formatar";

/** Valor em WydenCoins na pílula dourada. */
export function ValorWc({ valor, grande = false }: { valor: number; grande?: boolean }) {
  return (
    <span className={`wc${grande ? " wc--grande" : ""}`}>
      <Moeda tamanho={16} />
      {formatarWc(valor)}
    </span>
  );
}
