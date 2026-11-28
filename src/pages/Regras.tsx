import { useEffect, useMemo, useState } from "react";
import { Aviso, Botao, CabecalhoPagina, Cartao, Carregando, ErroCarga, Interruptor } from "../components/ui";
import { nomeFrequencia } from "../conteudo/textos";
import { useCarregar } from "../hooks/useCarregar";
import { cicloAtual } from "../lib/ciclo";
import { formatarWc } from "../lib/formatar";
import { listarExtracoes, listarRegras, obterPrevia, salvarRegras } from "../services/admin";
import type { Regra } from "../types/dominio";

const ordemGrupos = [
  { eixo: "ACADEMICO", freq: "CICLO" }, { eixo: "ACADEMICO", freq: "EVENTO" }, { eixo: "ACADEMICO", freq: "SEMESTRE" },
  { eixo: "ESG", freq: "EVENTO" }, { eixo: "ESG", freq: "CICLO" }, { eixo: "ESG", freq: "SEMESTRE" },
] as const;

/** Consulta e ajuste dos valores das regras, com simulação sobre o último ciclo calculado. */
export default function Regras() {
  const original = useCarregar(listarRegras);
  const ultimaPrevia = useCarregar(async () => {
    const ex = (await listarExtracoes()).find((e) => e.status !== "erro");
    return ex ? obterPrevia(ex.id) : null;
  });
  const [edicao, setEdicao] = useState<Regra[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const proximo = cicloAtual(new Date(Date.now() + 16 * 86_400_000));

  useEffect(() => {
    if (original.dados) setEdicao(original.dados);
  }, [original.dados]);

  const alteradas = useMemo(
    () => edicao.filter((r) => {
      const o = original.dados?.find((x) => x.codigo === r.codigo);
      return o && (o.valorWc !== r.valorWc || o.ativa !== r.ativa);
    }),
    [edicao, original.dados],
  );

  const simulacao = useMemo(() => {
    if (!ultimaPrevia.dados) return null;
    return ultimaPrevia.dados.porRegra.reduce((s, linha) => {
      const r = edicao.find((x) => x.codigo === linha.regra);
      return s + (r && r.ativa ? r.valorWc * linha.alunos : 0);
    }, 0);
  }, [edicao, ultimaPrevia.dados]);

  function muda(codigo: string, parcial: Partial<Regra>) {
    setSalvo(false);
    setEdicao((xs) => xs.map((r) => (r.codigo === codigo ? { ...r, ...parcial } : r)));
  }

  async function salvar() {
    setErro(null);
    if (edicao.some((r) => !Number.isInteger(r.valorWc) || r.valorWc < 0)) return setErro("Os valores precisam ser números inteiros a partir de 0.");
    setSalvando(true);
    try {
      await salvarRegras(alteradas.map(({ codigo, valorWc, ativa }) => ({ codigo, valorWc, ativa })));
      setSalvo(true);
      original.recarregar();
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <CabecalhoPagina titulo="Regras de recompensa" descricao="Valores usados pelo motor para calcular as emissões. O aluno vê estas regras em Como ganhar."
        acoes={<>
          <Botao variante="secundario" disabled={!alteradas.length || salvando} onClick={() => original.dados && setEdicao(original.dados)}>Descartar</Botao>
          <Botao disabled={!alteradas.length || salvando} onClick={salvar}>{salvando ? "Salvando…" : alteradas.length ? `Salvar ${alteradas.length} ${alteradas.length === 1 ? "alteração" : "alterações"}` : "Salvar alterações"}</Botao>
        </>} />
      <div className="linha linha--topo" style={{ gap: 16 }}>
        <div style={{ flex: "1 1 300px" }}><Aviso>Alterações valem a partir do <b>próximo ciclo</b> ({proximo.texto}). Emissões já aprovadas não mudam.</Aviso></div>
        {simulacao !== null && ultimaPrevia.dados && (
          <div style={{ flex: "1 1 300px" }}>
            <Aviso tom={alteradas.length ? "alerta" : "info"}>
              Com estes valores, o último ciclo calculado teria emitido <b>{formatarWc(simulacao)}</b> para {ultimaPrevia.dados.alunos} alunos
              {simulacao !== ultimaPrevia.dados.totalWc && <> (hoje: {formatarWc(ultimaPrevia.dados.totalWc)})</>}.
            </Aviso>
          </div>
        )}
      </div>
      {erro && <Aviso tom="erro">{erro}</Aviso>}
      {salvo && <Aviso tom="sucesso">Regras salvas. Valem a partir do próximo ciclo.</Aviso>}
      {original.carregando && <Carregando />}
      {original.erro && <ErroCarga erro={original.erro} tentarDeNovo={original.recarregar} />}
      {edicao.length > 0 && (
        <Cartao semEspaco>
          <div className="tabela-rolagem">
            <table className="tabela" style={{ minWidth: 640 }}>
              <thead><tr><th>Código</th><th>O que o aluno faz</th><th>Valor (WC)</th><th>Ativa</th></tr></thead>
              <tbody>
                {ordemGrupos.map((g) => {
                  const linhas = edicao.filter((r) => r.eixo === g.eixo && r.frequencia === g.freq);
                  if (!linhas.length) return null;
                  return [
                    <tr key={`${g.eixo}-${g.freq}`} className="tabela__grupo">
                      <td colSpan={4}>{g.eixo === "ACADEMICO" ? "ACADÊMICO" : "ESG"} · {nomeFrequencia[g.freq].toUpperCase()}</td>
                    </tr>,
                    ...linhas.map((r) => (
                      <tr key={r.codigo}>
                        <td><code>{r.codigo}</code></td>
                        <td>{r.descricao}</td>
                        <td style={{ width: 140 }}>
                          <label htmlFor={`valor-${r.codigo}`} className="sr-only">Valor de {r.codigo} em WC</label>
                          <input id={`valor-${r.codigo}`} type="number" min={0} step={10} className="entrada" style={{ width: 110, minHeight: 40, textAlign: "right" }}
                            value={r.valorWc} onChange={(e) => muda(r.codigo, { valorWc: Number(e.target.value) })} />
                        </td>
                        <td style={{ width: 70 }}><Interruptor ligado={r.ativa} aoMudar={(v) => muda(r.codigo, { ativa: v })} rotulo={`Regra ${r.codigo} ativa`} /></td>
                      </tr>
                    )),
                  ];
                })}
              </tbody>
            </table>
          </div>
        </Cartao>
      )}
    </>
  );
}
