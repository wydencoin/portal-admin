/** Grupo de filtros em pílula (um selecionado por vez). */
export function Pilulas<T extends string>({ opcoes, valor, aoMudar, rotulo }: {
  opcoes: { valor: T; texto: string }[]; valor: T; aoMudar: (v: T) => void; rotulo: string;
}) {
  return (
    <div className="pilulas" role="group" aria-label={rotulo}>
      {opcoes.map((o) => (
        <button key={o.valor} type="button" className="pilula" aria-pressed={o.valor === valor} onClick={() => aoMudar(o.valor)}>
          {o.texto}
        </button>
      ))}
    </div>
  );
}
