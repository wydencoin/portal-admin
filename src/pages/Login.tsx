import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Aviso, Botao, Campo, Cartao, Icone, Moeda } from "../components/ui";
import { config } from "../lib/config";
import { caminhos } from "../routes/caminhos";
import { entrar, recuperarSenha } from "../services/auth";
import "./paginas.css";

/** Entrar com e-mail e senha. O domínio também fica atrás do Cloudflare Access. */
export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const navegar = useNavigate();

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await entrar(email.trim(), senha);
      navegar(caminhos.beneficios);
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  async function esqueci() {
    setErro(null);
    if (!email.includes("@")) return setErro("Digite seu e-mail para receber o link de nova senha.");
    try {
      await recuperarSenha(email.trim());
      setAviso("Se o e-mail estiver cadastrado, você vai receber um link para criar uma nova senha.");
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  return (
    <div className="login-admin">
      <div className="login-admin__coluna pilha" style={{ gap: 20 }}>
        <span className="login-admin__marca">
          <Moeda tamanho={40} />
          <span className="pilha" style={{ gap: 0 }}><b>WydenCoin</b><span className="texto-sm texto-suave">Portal administrativo</span></span>
        </span>
        <Cartao>
          <form className="pilha" onSubmit={enviar}>
            <h1 style={{ fontSize: "var(--titulo-lg)" }}>Entrar</h1>
            <Campo rotulo="E-mail" type="email" autoComplete="username" required placeholder="nome@instituicao.edu.br" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Campo rotulo="Senha" type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
            {erro && <Aviso tom="erro">{erro}</Aviso>}
            {aviso && <Aviso tom="sucesso">{aviso}</Aviso>}
            <Botao type="submit" bloco disabled={enviando}>{enviando ? "Entrando…" : "Entrar"}</Botao>
            <button type="button" className="botao botao--fantasma" onClick={esqueci} style={{ color: "var(--cor-primaria)" }}>Esqueci minha senha</button>
            {config.usarMock && <Aviso>Modo demonstração: o botão entra direto.</Aviso>}
          </form>
        </Cartao>
        <p className="linha linha--topo texto-xs texto-suave" style={{ flexWrap: "nowrap" }}>
          <Icone nome="cadeado" tamanho={18} />
          Área restrita a administradores e confirmadores. O acesso também passa pela verificação do Cloudflare Access.
        </p>
      </div>
    </div>
  );
}
