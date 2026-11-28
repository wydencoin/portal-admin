import { useCallback, useState, type FormEvent } from "react";
import { Aviso, Botao, Campo, Cartao, CabecalhoPagina, Carregando, Icone, Selo, type NomeIcone } from "../components/ui";
import { LeitorQr } from "../components/dominio/LeitorQr";
import { leitorDisponivel } from "../lib/camera";
import { useCarregar } from "../hooks/useCarregar";
import { formatarData, formatarHora, mascararMatricula } from "../lib/formatar";
import { confirmarUso, listarConfirmadosHoje, verificarVoucher } from "../services/admin";
import type { UsoConfirmado, VerificacaoVoucher } from "../types/dominio";

const motivo: Record<Exclude<VerificacaoVoucher, { valido: true }>["motivo"], { titulo: string; icone: NomeIcone; cor: string }> = {
  nao_encontrado: { titulo: "Código não encontrado", icone: "busca", cor: "var(--cor-texto-suave)" },
  utilizado: { titulo: "Já utilizado", icone: "fechar", cor: "var(--cor-erro)" },
  expirado: { titulo: "Expirado", icone: "relogio", cor: "var(--cor-moeda-escura)" },
  cancelado: { titulo: "Cancelado pelo aluno", icone: "fechar", cor: "var(--cor-erro)" },
  outro_confirmador: { titulo: "Não é deste confirmador", icone: "alerta", cor: "var(--cor-erro)" },
};

/** Tela do confirmador: digitar ou ler o código do voucher. Pensada para o celular. */
export default function ConfirmarUso() {
  const [codigo, setCodigo] = useState("");
  const [lendo, setLendo] = useState(false);
  const [verificando, setVerificando] = useState(false);
  const [resultado, setResultado] = useState<VerificacaoVoucher | null>(null);
  const [confirmando, setConfirmando] = useState(false);
  const [feito, setFeito] = useState<UsoConfirmado | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const hoje = useCarregar(listarConfirmadosHoje);

  const verificar = useCallback(async (c: string) => {
    const limpo = c.trim().toUpperCase();
    if (!limpo) return;
    setCodigo(limpo);
    setErro(null);
    setFeito(null);
    setResultado(null);
    setVerificando(true);
    try {
      setResultado(await verificarVoucher(limpo));
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setVerificando(false);
    }
  }, []);

  const aoLer = useCallback((lido: string) => {
    setLendo(false);
    verificar(lido);
  }, [verificar]);

  function enviar(e: FormEvent) {
    e.preventDefault();
    verificar(codigo);
  }

  async function confirmar() {
    setConfirmando(true);
    setErro(null);
    try {
      setFeito(await confirmarUso(codigo));
      setResultado(null);
      hoje.recarregar();
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setConfirmando(false);
    }
  }

  function novo() {
    setCodigo("");
    setFeito(null);
    setResultado(null);
  }

  return (
    <div className="pilha" style={{ maxWidth: 640, width: "100%", margin: "0 auto", gap: 20 }}>
      <CabecalhoPagina titulo="Confirmar uso" descricao="Digite o código que o aluno mostrar ou leia o QR code do voucher." />
      <Cartao>
        <form className="pilha" onSubmit={enviar}>
          <Campo rotulo="Código do voucher" className="entrada--codigo" value={codigo} maxLength={12} autoComplete="off" autoCapitalize="characters"
            spellCheck={false} onChange={(e) => setCodigo(e.target.value.toUpperCase())} />
          <div className="linha">
            <Botao type="submit" disabled={!codigo.trim() || verificando} style={{ flex: "1 1 160px" }}>{verificando ? "Verificando…" : "Verificar"}</Botao>
            {leitorDisponivel && (
              <Botao variante="secundario" icone="camera" onClick={() => setLendo(true)} style={{ flex: "1 1 160px" }}>Ler QR code</Botao>
            )}
          </div>
          {lendo && <LeitorQr aoLer={aoLer} aoFechar={() => setLendo(false)} />}
        </form>
      </Cartao>

      <div aria-live="polite" className="pilha">
        {erro && <Aviso tom="erro">{erro}</Aviso>}
        {resultado?.valido && (
          <Cartao tom="destaque" className="pilha" style={{ gap: 12 }}>
            <span className="linha texto-sucesso forte" style={{ gap: 10, fontSize: 17 }}><Icone nome="ok" tamanho={24} />Voucher válido</span>
            <h2>{resultado.resgate.beneficioNome}</h2>
            <div>
              <div className="linha-par"><span>Aluno</span><span>Matrícula {mascararMatricula(resultado.resgate.matricula)}</span></div>
              <div className="linha-par"><span>Resgatado em</span><span>{formatarData(resultado.resgate.criadoEm)}</span></div>
              <div className="linha-par"><span>Expira em</span><span>{formatarData(resultado.resgate.expiraEm)}</span></div>
              <div className="linha-par"><span>Confirmado por</span><span>{resultado.resgate.confirmador}</span></div>
            </div>
            <Botao bloco grande onClick={confirmar} disabled={confirmando}>{confirmando ? "Confirmando…" : "Confirmar uso"}</Botao>
          </Cartao>
        )}
        {resultado && !resultado.valido && (
          <Cartao tom="erro" className="linha linha--topo" style={{ flexWrap: "nowrap" }}>
            <Icone nome={motivo[resultado.motivo].icone} tamanho={22} cor={motivo[resultado.motivo].cor} />
            <span className="pilha" style={{ gap: 2 }}><b>{motivo[resultado.motivo].titulo}</b><span className="texto-sm texto-suave">{resultado.detalhe}</span></span>
          </Cartao>
        )}
        {feito && (
          <Cartao className="pilha" style={{ background: "var(--cor-primaria-clara)", borderColor: "var(--cor-primaria-clara)", gap: 10, alignItems: "flex-start" }}>
            <Icone nome="ok" tamanho={36} cor="var(--cor-sucesso)" />
            <h2>Uso confirmado às {formatarHora(feito.confirmadoEm)}</h2>
            <p className="texto-sm texto-suave">O voucher {feito.codigoVoucher} agora está como <b>Utilizado</b> e não pode ser usado de novo.</p>
            <Botao variante="secundario" onClick={novo}>Confirmar outro voucher</Botao>
          </Cartao>
        )}
      </div>

      <Cartao semEspaco>
        <h2 className="cartao__topo" style={{ fontSize: "var(--titulo-sm)" }}>Confirmados hoje</h2>
        {hoje.carregando && <div className="cartao__rodape"><Carregando linhas={1} /></div>}
        {hoje.dados?.map((u) => (
          <div key={u.codigoVoucher} className="linha linha--entre" style={{ padding: "14px 20px", borderTop: "1px solid var(--cor-linha)" }}>
            <span className="pilha" style={{ gap: 2, flex: "1 1 220px" }}>
              <b>{u.beneficioNome}</b>
              <span className="texto-xs texto-suave">{u.codigoVoucher} · {formatarHora(u.confirmadoEm)} · Matrícula {mascararMatricula(u.matricula)}</span>
            </span>
            <Selo tom="info">Utilizado</Selo>
          </div>
        ))}
        {hoje.dados?.length === 0 && <p className="estado">Nenhum uso confirmado hoje.</p>}
      </Cartao>
    </div>
  );
}
