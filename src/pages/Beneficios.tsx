import { useState } from "react";
import { Botao, CabecalhoPagina, Cartao, Carregando, ErroCarga, Estatistica, Icone, Interruptor, ValorWc } from "../components/ui";
import { FormBeneficio } from "../components/dominio/FormBeneficio";
import { nomeConfirmador } from "../conteudo/textos";
import { useCarregar } from "../hooks/useCarregar";
import { gradeMin } from "../lib/estilo";
import { listarBeneficios, listarParceiros, obterResumo, salvarBeneficio, definirAtivo } from "../services/admin";
import type { Beneficio, NovoBeneficio } from "../types/dominio";

function estoque(b: Beneficio) {
  if (b.quantidadeTotal === null || b.quantidadeRestante === null) return { texto: "Sem limite", tom: "" };
  const pct = b.quantidadeTotal ? b.quantidadeRestante / b.quantidadeTotal : 0;
  return { texto: `${b.quantidadeRestante} / ${b.quantidadeTotal}`, tom: b.quantidadeRestante === 0 ? "texto-erro forte" : pct <= 0.25 ? "forte" : "" };
}

/** Cadastro e edição de benefícios: preço, estoque, validade, confirmador. */
export default function Beneficios() {
  const lista = useCarregar(listarBeneficios);
  const parceiros = useCarregar(listarParceiros);
  const resumo = useCarregar(obterResumo);
  const [editando, setEditando] = useState<Beneficio | "novo" | null>(null);

  const dados = lista.dados ?? [];
  const baixos = dados.filter((b) => b.quantidadeTotal && b.quantidadeRestante && b.quantidadeRestante / b.quantidadeTotal <= 0.25).length;
  const esgotados = dados.filter((b) => b.quantidadeRestante === 0).length;

  async function salvar(d: NovoBeneficio, id?: number) {
    await salvarBeneficio(d, id);
    setEditando(null);
    lista.recarregar();
  }

  async function alternar(b: Beneficio, ativo: boolean) {
    lista.definir(dados.map((x) => (x.id === b.id ? { ...x, ativo } : x)));
    try {
      await definirAtivo(b.id, ativo);
    } catch {
      lista.recarregar();
    }
  }

  return (
    <>
      <CabecalhoPagina titulo="Benefícios" descricao="O que está ativo aqui aparece no catálogo do aluno."
        acoes={<Botao icone="mais" onClick={() => setEditando("novo")}>Novo benefício</Botao>} />
      <div className="grade" style={gradeMin(180)}>
        <Estatistica rotulo="Ativos" valor={lista.dados ? dados.filter((b) => b.ativo).length : "…"} />
        <Estatistica rotulo="Estoque baixo" valor={lista.dados ? baixos : "…"} corValor="var(--cor-moeda-escura)" />
        <Estatistica rotulo="Esgotados" valor={lista.dados ? esgotados : "…"} corValor="var(--cor-erro)" />
        <Estatistica rotulo="Vouchers ativos" valor={resumo.dados?.vouchersAtivos ?? "…"} />
      </div>
      <div className="dividir">
        <Cartao semEspaco className="dividir__principal">
          {lista.carregando && <div className="cartao__rodape"><Carregando /></div>}
          {lista.erro && <div className="cartao__rodape"><ErroCarga erro={lista.erro} tentarDeNovo={lista.recarregar} /></div>}
          {lista.dados && (
            <div className="tabela-rolagem">
              <table className="tabela" style={{ minWidth: 860 }}>
                <thead>
                  <tr><th>Benefício</th><th>Preço</th><th>Estoque</th><th>Limite/mês</th><th>Validade</th><th>Confirma</th><th>Ativo</th><th><span className="sr-only">Ações</span></th></tr>
                </thead>
                <tbody>
                  {dados.map((b) => {
                    const e = estoque(b);
                    return (
                      <tr key={b.id} aria-selected={editando !== "novo" && editando?.id === b.id}>
                        <td className="forte">{b.nome}</td>
                        <td><ValorWc valor={b.precoWc} /></td>
                        <td className={e.tom} style={e.tom === "forte" ? { color: "var(--cor-moeda-escura)" } : undefined}>{e.texto}</td>
                        <td>{b.limitePorAlunoMes ?? "—"}</td>
                        <td>{b.validadeDias} dias</td>
                        <td>{nomeConfirmador[b.confirmadorTipo]}</td>
                        <td><Interruptor ligado={b.ativo} aoMudar={(v) => alternar(b, v)} rotulo={`Ativo: ${b.nome}`} /></td>
                        <td><button type="button" className="botao-icone" aria-label={`Editar ${b.nome}`} onClick={() => setEditando(b)}><Icone nome="editar" /></button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Cartao>
        {editando && parceiros.dados && (
          <FormBeneficio key={editando === "novo" ? "novo" : editando.id} beneficio={editando === "novo" ? null : editando}
            parceiros={parceiros.dados} aoSalvar={salvar} aoFechar={() => setEditando(null)} />
        )}
      </div>
    </>
  );
}
