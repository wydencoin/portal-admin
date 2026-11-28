import { useEffect, useState, type FormEvent } from "react";
import { Aviso, Botao, CabecalhoPagina, Campo, CampoSelecao, Cartao, Carregando, ErroCarga, Selo, ValorWc, type TomSelo } from "../components/ui";
import { useCarregar } from "../hooks/useCarregar";
import { formatarData } from "../lib/formatar";
import { criarAcaoEsg, listarAcoesEsg, listarParticipacoes, listarRegras, validarParticipacoes } from "../services/admin";
import type { AcaoEsg, Participacao } from "../types/dominio";
import "./paginas.css";

const seloStatus: Record<Participacao["status"], { texto: string; tom: TomSelo }> = {
  pendente: { texto: "Pendente", tom: "alerta" },
  validada: { texto: "Validada", tom: "sucesso" },
  recusada: { texto: "Recusada", tom: "erro" },
};

function NovaAcao({ regras, aoCriar, aoFechar }: { regras: { valor: string; texto: string }[]; aoCriar: (a: AcaoEsg) => void; aoFechar: () => void }) {
  const [nome, setNome] = useState("");
  const [data, setData] = useState("");
  const [ods, setOds] = useState("");
  const [regra, setRegra] = useState(regras[0]?.valor ?? "");
  const [erro, setErro] = useState<string | null>(null);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const listaOds = ods.split(/[\s,;]+/).map(Number).filter((n) => n >= 1 && n <= 17);
    if (!nome.trim() || !data || !listaOds.length) return setErro("Preencha nome, data e ao menos um ODS (1 a 17).");
    try {
      aoCriar(await criarAcaoEsg({ nome: nome.trim(), dataAcao: new Date(`${data}T12:00:00`).toISOString(), ods: listaOds, regraCodigo: regra, organizador: "Coordenação" }));
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  return (
    <Cartao>
      <form className="pilha" onSubmit={enviar} aria-label="Nova ação ESG">
        <h2 style={{ fontSize: "var(--titulo-sm)" }}>Nova ação</h2>
        <Campo rotulo="Nome da ação" value={nome} onChange={(e) => setNome(e.target.value)} />
        <div className="grade-2">
          <Campo rotulo="Data" type="date" value={data} onChange={(e) => setData(e.target.value)} />
          <Campo rotulo="ODS" dica="Números de 1 a 17, separados por vírgula" placeholder="11, 12" value={ods} onChange={(e) => setOds(e.target.value)} />
        </div>
        <CampoSelecao rotulo="Regra de recompensa" value={regra} onChange={(e) => setRegra(e.target.value)} opcoes={regras} />
        {erro && <Aviso tom="erro">{erro}</Aviso>}
        <div className="linha"><Botao type="submit">Cadastrar ação</Botao><Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao></div>
      </form>
    </Cartao>
  );
}

/** Cadastro de ações ESG e validação de participações. */
export default function AcoesEsg() {
  const acoes = useCarregar(listarAcoesEsg);
  const regras = useCarregar(listarRegras);
  const [selecionada, setSelecionada] = useState<number | null>(null);
  const [nova, setNova] = useState(false);
  const acaoId = selecionada ?? acoes.dados?.[0]?.id ?? null;
  const acao = acoes.dados?.find((a) => a.id === acaoId);
  const participacoes = useCarregar(() => (acaoId ? listarParticipacoes(acaoId) : Promise.resolve([])), [acaoId]);
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);

  const pendentes = participacoes.dados?.filter((p) => p.status === "pendente") ?? [];
  const regraEsg = regras.dados?.filter((r) => r.eixo === "ESG") ?? [];
  const valorAcao = regras.dados?.find((r) => r.codigo === acao?.regraCodigo)?.valorWc;

  // Ao trocar de ação ou recarregar, marca todas as pendentes.
  useEffect(() => {
    setMarcadas((participacoes.dados ?? []).filter((p) => p.status === "pendente").map((p) => p.matricula));
  }, [participacoes.dados]);

  function marcar(m: string, sim: boolean) {
    setMarcadas((xs) => (sim ? [...xs, m] : xs.filter((x) => x !== m)));
  }

  async function decidir(aprovar: boolean) {
    if (!acaoId || !marcadas.length) return;
    setSalvando(true);
    setMensagem(null);
    try {
      await validarParticipacoes(acaoId, marcadas, aprovar);
      setMensagem(`${marcadas.length} ${marcadas.length === 1 ? "participação" : "participações"} ${aprovar ? "validada(s): entram na próxima emissão" : "recusada(s)"}.`);
      participacoes.recarregar();
      acoes.recarregar();
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <CabecalhoPagina titulo="Ações ESG" descricao="Cadastre ações socioambientais e valide quem participou. Participações validadas entram na próxima emissão."
        acoes={!nova && <Botao icone="mais" onClick={() => setNova(true)}>Nova ação</Botao>} />
      {nova && regras.dados && (
        <NovaAcao regras={regraEsg.map((r) => ({ valor: r.codigo, texto: `${r.codigo} · ${r.valorWc} WC` }))}
          aoFechar={() => setNova(false)} aoCriar={(a) => { setNova(false); setSelecionada(a.id); acoes.recarregar(); }} />
      )}
      {acoes.erro && <ErroCarga erro={acoes.erro} tentarDeNovo={acoes.recarregar} />}
      <div className="dividir">
        <section className="pilha" style={{ flex: "1 1 280px", minWidth: 0, gap: 10 }} aria-label="Ações">
          <h2 style={{ fontSize: "var(--titulo-sm)" }}>Ações</h2>
          {acoes.carregando && <Carregando linhas={2} />}
          {acoes.dados?.map((a) => (
            <button key={a.id} type="button" className="acao-item" aria-pressed={a.id === acaoId} onClick={() => { setSelecionada(a.id); setMensagem(null); }}>
              <b>{a.nome}</b>
              <span className="texto-xs texto-suave">{formatarData(a.dataAcao)} · regra {a.regraCodigo}</span>
              <span className="linha" style={{ gap: 6 }}>
                <Selo tom="sucesso">ODS {a.ods.join(" · ")}</Selo>
                {a.pendentes > 0 ? <Selo tom="alerta">{a.pendentes} pendentes</Selo> : <Selo>{new Date(a.dataAcao) > new Date() ? "Inscrições abertas" : "Sem pendências"}</Selo>}
              </span>
            </button>
          ))}
        </section>

        <Cartao semEspaco className="dividir__principal">
          {acao && (
            <div className="cartao__topo" style={{ flexDirection: "column", alignItems: "flex-start", gap: 6 }}>
              <h2 style={{ fontSize: "var(--titulo-sm)" }}>{acao.nome}</h2>
              <span className="texto-sm texto-suave linha" style={{ gap: 6 }}>
                {formatarData(acao.dataAcao)} · Organização: {acao.organizador ?? "—"}
                {valorAcao !== undefined && <> · cada participação validada vale <ValorWc valor={valorAcao} /></>}
              </span>
            </div>
          )}
          {participacoes.carregando && <div className="cartao__rodape"><Carregando linhas={2} /></div>}
          {participacoes.dados && participacoes.dados.length > 0 && (
            <div className="tabela-rolagem">
              <table className="tabela" style={{ minWidth: 520 }}>
                <thead>
                  <tr>
                    <th style={{ width: 44 }}>
                      <input type="checkbox" className="marcador" aria-label="Selecionar todas as pendentes" disabled={!pendentes.length}
                        checked={pendentes.length > 0 && marcadas.length === pendentes.length}
                        onChange={(e) => setMarcadas(e.target.checked ? pendentes.map((p) => p.matricula) : [])} />
                    </th>
                    <th>Matrícula</th><th>Evidência</th><th>Situação</th>
                  </tr>
                </thead>
                <tbody>
                  {participacoes.dados.map((p) => (
                    <tr key={p.matricula}>
                      <td>{p.status === "pendente" && (
                        <input type="checkbox" className="marcador" aria-label={`Selecionar ${p.matricula}`}
                          checked={marcadas.includes(p.matricula)} onChange={(e) => marcar(p.matricula, e.target.checked)} />
                      )}</td>
                      <td className="forte">{p.matricula}</td>
                      <td>{p.evidencia ?? "Sem evidência"}</td>
                      <td><Selo tom={seloStatus[p.status].tom}>{seloStatus[p.status].texto}</Selo></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {participacoes.dados?.length === 0 && <p className="estado">Ninguém fez check-in nesta ação ainda.</p>}
          <div className="cartao__rodape pilha">
            {mensagem && <Aviso tom="sucesso">{mensagem}</Aviso>}
            {pendentes.length > 0 && (
              <div className="linha linha--fim">
                <Botao variante="perigo" disabled={!marcadas.length || salvando} onClick={() => decidir(false)}>Recusar selecionadas</Botao>
                <Botao icone="ok" disabled={!marcadas.length || salvando} onClick={() => decidir(true)}>
                  Validar {marcadas.length} {marcadas.length === 1 ? "participação" : "participações"}
                </Botao>
              </div>
            )}
          </div>
        </Cartao>
      </div>
    </>
  );
}
