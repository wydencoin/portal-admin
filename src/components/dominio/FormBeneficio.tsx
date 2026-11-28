import { useState, type FormEvent } from "react";
import { Aviso, Botao, Campo, CampoSelecao, CampoTexto, Cartao, Icone, Interruptor } from "../ui";
import { nomeConfirmador } from "../../conteudo/textos";
import type { Beneficio, ConfirmadorTipo, NovoBeneficio, Parceiro } from "../../types/dominio";

const vazio: NovoBeneficio = {
  nome: "", descricao: "", precoWc: 100, quantidadeTotal: null, limitePorAlunoMes: 1, validadeDias: 30,
  parceiroId: 0, confirmadorTipo: "admin", ativo: true,
};

type Props = {
  beneficio: Beneficio | null;
  parceiros: Parceiro[];
  aoSalvar: (dados: NovoBeneficio, id?: number) => Promise<void>;
  aoFechar: () => void;
};

/** Cadastro e edição de benefício. `beneficio` null = novo. */
export function FormBeneficio({ beneficio, parceiros, aoSalvar, aoFechar }: Props) {
  const [d, setD] = useState<NovoBeneficio>(() => {
    if (!beneficio) return { ...vazio, parceiroId: parceiros[0]?.id ?? 0 };
    const b = beneficio;
    return {
      nome: b.nome, descricao: b.descricao, precoWc: b.precoWc, quantidadeTotal: b.quantidadeTotal, limitePorAlunoMes: b.limitePorAlunoMes,
      validadeDias: b.validadeDias, parceiroId: b.parceiroId, confirmadorTipo: b.confirmadorTipo, ativo: b.ativo,
    };
  });
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const muda = <K extends keyof NovoBeneficio>(k: K, v: NovoBeneficio[K]) => setD((x) => ({ ...x, [k]: v }));
  const numOuNull = (s: string) => (s.trim() === "" ? null : Number(s));

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (!d.nome.trim()) return setErro("Dê um nome ao benefício.");
    if (!(d.precoWc > 0)) return setErro("O preço precisa ser maior que zero.");
    setErro(null);
    setSalvando(true);
    try {
      await aoSalvar({ ...d, nome: d.nome.trim() }, beneficio?.id);
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Cartao como="aside" className="dividir__lateral">
      <form className="pilha" onSubmit={enviar} aria-label={beneficio ? "Editar benefício" : "Novo benefício"}>
        <div className="linha linha--entre">
          <h2>{beneficio ? "Editar benefício" : "Novo benefício"}</h2>
          <button type="button" className="botao-icone botao-icone--sem-borda" aria-label="Fechar" onClick={aoFechar}><Icone nome="fechar" tamanho={20} /></button>
        </div>
        <Campo rotulo="Nome" value={d.nome} onChange={(e) => muda("nome", e.target.value)} required />
        <CampoTexto rotulo="Descrição" rows={3} value={d.descricao ?? ""} onChange={(e) => muda("descricao", e.target.value)} />
        <div className="grade-2">
          <Campo rotulo="Preço (WC)" type="number" min={1} value={d.precoWc} onChange={(e) => muda("precoWc", Number(e.target.value))} />
          <Campo rotulo="Quantidade total" type="number" min={0} dica="Vazio = sem limite" value={d.quantidadeTotal ?? ""} onChange={(e) => muda("quantidadeTotal", numOuNull(e.target.value))} />
          <Campo rotulo="Limite por aluno/mês" type="number" min={1} dica="Vazio = sem limite" value={d.limitePorAlunoMes ?? ""} onChange={(e) => muda("limitePorAlunoMes", numOuNull(e.target.value))} />
          <Campo rotulo="Validade (dias)" type="number" min={1} value={d.validadeDias} onChange={(e) => muda("validadeDias", Number(e.target.value))} />
        </div>
        <CampoSelecao rotulo="Parceiro" value={String(d.parceiroId)} onChange={(e) => muda("parceiroId", Number(e.target.value))}
          opcoes={parceiros.map((p) => ({ valor: String(p.id), texto: p.nome }))} />
        <CampoSelecao rotulo="Quem confirma o uso" value={d.confirmadorTipo} onChange={(e) => muda("confirmadorTipo", e.target.value as ConfirmadorTipo)}
          opcoes={Object.entries(nomeConfirmador).map(([valor, texto]) => ({ valor, texto }))} />
        <div className="linha linha--entre">
          <span className="campo__rotulo">Visível no catálogo</span>
          <Interruptor ligado={d.ativo} aoMudar={(v) => muda("ativo", v)} rotulo="Visível no catálogo" />
        </div>
        {erro && <Aviso tom="erro">{erro}</Aviso>}
        <div className="linha">
          <Botao type="submit" disabled={salvando} style={{ flex: "1 1 140px" }}>{salvando ? "Salvando…" : "Salvar"}</Botao>
          <Botao variante="secundario" onClick={aoFechar} style={{ flex: "1 1 120px" }}>Cancelar</Botao>
        </div>
      </form>
    </Cartao>
  );
}
