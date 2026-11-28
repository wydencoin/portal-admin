import { useRef, useState } from "react";
import { Aviso, Botao, CabecalhoPagina, Cartao, Carregando, ErroCarga, Icone, Selo } from "../components/ui";
import { Etapas } from "../components/dominio/Etapas";
import { statusExtracao } from "../conteudo/textos";
import { useCarregar } from "../hooks/useCarregar";
import { formatarData, formatarHora, formatarNumero, formatarWc } from "../lib/formatar";
import { aprovarExtracao, descartarExtracao, enviarPlanilha, listarExtracoes, obterPrevia } from "../services/admin";
import type { Extracao } from "../types/dominio";
import "./paginas.css";

const ETAPAS = ["Enviar planilha", "Prévia calculada", "Aprovar", "Emitido na blockchain"];

/** Enviar planilha, ver prévia das emissões do ciclo e aprovar. */
export default function Importar() {
  const extracoes = useCarregar(listarExtracoes);
  const pendente: Extracao | undefined = extracoes.dados?.find((e) => e.status === "calculada" || e.status === "importada");
  const previa = useCarregar(() => (pendente ? obterPrevia(pendente.id) : Promise.resolve(null)), [pendente?.id]);
  const [enviando, setEnviando] = useState(false);
  const [aprovando, setAprovando] = useState(false);
  const [mostrarIgnoradas, setMostrarIgnoradas] = useState(false);
  const [emitida, setEmitida] = useState<{ total: number; emissoes: number; hora: string } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const arquivoRef = useRef<HTMLInputElement>(null);

  const etapa = emitida ? 4 : pendente ? (pendente.status === "calculada" ? 2 : 1) : 0;

  async function enviar(arquivo: File | undefined) {
    if (!arquivo) return;
    setErro(null);
    setEmitida(null);
    setEnviando(true);
    try {
      await enviarPlanilha(arquivo);
      extracoes.recarregar();
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
      if (arquivoRef.current) arquivoRef.current.value = "";
    }
  }

  async function aprovar() {
    if (!pendente || !previa.dados) return;
    setErro(null);
    setAprovando(true);
    try {
      await aprovarExtracao(pendente.id);
      setEmitida({ total: previa.dados.totalWc, emissoes: previa.dados.totalEmissoes, hora: formatarHora(new Date().toISOString()) });
      extracoes.recarregar();
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setAprovando(false);
    }
  }

  async function descartar() {
    if (!pendente) return;
    await descartarExtracao(pendente.id);
    extracoes.recarregar();
  }

  const p = previa.dados;
  const historico = extracoes.dados?.filter((e) => e !== pendente) ?? [];

  return (
    <>
      <CabecalhoPagina titulo="Importar indicadores" descricao="A cada ciclo de 15 dias: envie a planilha, confira a prévia que o motor calculou e aprove a emissão." />
      <Etapas etapas={ETAPAS} atual={etapa} />
      {erro && <Aviso tom="erro">{erro}</Aviso>}
      {emitida && (
        <Aviso tom="sucesso">
          <b>Emissão enviada.</b> {formatarNumero(emitida.emissoes)} emissões ({formatarWc(emitida.total)}) registradas na blockchain às {emitida.hora}. Os alunos já veem os créditos no extrato.
        </Aviso>
      )}

      <div className="dividir">
        <Cartao className="pilha" style={{ flex: "1 1 280px", minWidth: 0 }}>
          <h2 style={{ fontSize: "var(--titulo-sm)" }}>Planilha do ciclo</h2>
          {pendente && (
            <>
              <div className="arquivo">
                <Icone nome="arquivo" tamanho={28} cor="var(--cor-primaria)" />
                <span className="pilha" style={{ gap: 2, minWidth: 0 }}>
                  <b style={{ overflowWrap: "anywhere" }}>{pendente.arquivo}</b>
                  <span className="texto-xs texto-suave">Enviada em {formatarData(pendente.criadaEm)} às {formatarHora(pendente.criadaEm)}</span>
                </span>
              </div>
              {p && (
                <div>
                  <div className="linha-par"><span>Data de referência</span><span>{formatarData(pendente.dataReferencia)}</span></div>
                  <div className="linha-par"><span>Linhas lidas</span><span>{p.linhasLidas}</span></div>
                  <div className="linha-par"><span>Alunos encontrados</span><span>{p.alunos}</span></div>
                </div>
              )}
              {p && p.linhasIgnoradas.length > 0 && (
                <Aviso tom="alerta">
                  <b>{p.linhasIgnoradas.length} {p.linhasIgnoradas.length === 1 ? "linha ignorada" : "linhas ignoradas"}.</b>{" "}
                  <button type="button" className="link-botao" aria-expanded={mostrarIgnoradas} onClick={() => setMostrarIgnoradas((v) => !v)}>
                    {mostrarIgnoradas ? "Esconder" : "Ver linhas"}
                  </button>
                  {mostrarIgnoradas && (
                    <ul className="lista-simples">
                      {p.linhasIgnoradas.map((l) => <li key={l.linha}>Linha {l.linha} · {l.matricula} · {l.motivo}</li>)}
                    </ul>
                  )}
                </Aviso>
              )}
            </>
          )}
          <label className="zona-envio">
            <Icone nome="enviar" tamanho={24} cor="var(--cor-primaria)" />
            <span><b style={{ color: "var(--cor-primaria)" }}>{enviando ? "Enviando…" : pendente ? "Trocar planilha" : "Enviar planilha"}</b><br />.xlsx ou .csv exportado do SIA</span>
            <input ref={arquivoRef} type="file" accept=".xlsx,.csv" className="sr-only" disabled={enviando} onChange={(e) => enviar(e.target.files?.[0])} />
          </label>
        </Cartao>

        <Cartao semEspaco className="dividir__principal">
          <div className="cartao__topo">
            <h2 style={{ fontSize: "var(--titulo-sm)" }}>Prévia das emissões</h2>
            {p && <Selo>{p.ciclo}</Selo>}
          </div>
          {(extracoes.carregando || previa.carregando) && <div className="cartao__rodape"><Carregando linhas={2} /></div>}
          {extracoes.erro && <div className="cartao__rodape"><ErroCarga erro={extracoes.erro} tentarDeNovo={extracoes.recarregar} /></div>}
          {!extracoes.carregando && !pendente && !emitida && <p className="estado">Nenhuma planilha aguardando aprovação. Envie a do ciclo para ver a prévia.</p>}
          {emitida && !pendente && <p className="estado">Ciclo emitido. A próxima prévia aparece quando você enviar a planilha do próximo ciclo.</p>}
          {p && pendente && (
            <>
              <div className="tabela-rolagem">
                <table className="tabela" style={{ minWidth: 620 }}>
                  <thead><tr><th>Regra</th><th>Descrição</th><th className="num">Alunos</th><th className="num">WC cada</th><th className="num">Total</th></tr></thead>
                  <tbody>
                    {p.porRegra.map((r) => (
                      <tr key={r.regra}>
                        <td><code>{r.regra}</code></td><td>{r.descricao}</td><td className="num">{r.alunos}</td><td className="num">{r.valorWc}</td>
                        <td className="num forte">{formatarWc(r.alunos * r.valorWc)}</td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={4} className="forte">Total do ciclo · {p.totalEmissoes} emissões para {p.alunos} alunos</td>
                      <td className="num forte" style={{ fontSize: 16 }}>{formatarWc(p.totalWc)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="cartao__rodape linha linha--fim">
                <Botao variante="secundario" onClick={descartar} disabled={aprovando}>Descartar</Botao>
                <Botao icone="ok" onClick={aprovar} disabled={aprovando || pendente.status !== "calculada"}>
                  {aprovando ? "Emitindo…" : `Aprovar e emitir ${formatarWc(p.totalWc)}`}
                </Botao>
              </div>
            </>
          )}
        </Cartao>
      </div>

      <Cartao semEspaco>
        <h2 className="cartao__topo" style={{ fontSize: "var(--titulo-sm)" }}>Extrações anteriores</h2>
        <div className="tabela-rolagem">
          <table className="tabela" style={{ minWidth: 560 }}>
            <thead><tr><th>Data</th><th>Arquivo</th><th>Status</th><th>Resultado</th></tr></thead>
            <tbody>
              {historico.map((e) => (
                <tr key={e.id}>
                  <td>{formatarData(e.criadaEm)}</td>
                  <td>{e.arquivo}</td>
                  <td><Selo tom={statusExtracao[e.status].tom}>{statusExtracao[e.status].texto}</Selo></td>
                  <td>{e.erro ?? (e.totalWc !== null ? formatarWc(e.totalWc) : "—")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {extracoes.dados && historico.length === 0 && <p className="estado">Nenhuma extração anterior.</p>}
      </Cartao>
    </>
  );
}
