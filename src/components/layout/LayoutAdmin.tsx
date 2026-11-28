import { NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Icone, Moeda, type NomeIcone } from "../ui";
import { useCarregar } from "../../hooks/useCarregar";
import { caminhos } from "../../routes/caminhos";
import { obterUsuario } from "../../services/admin";
import { sair } from "../../services/auth";
import type { PerfilUsuario } from "../../types/dominio";
import "./layout.css";

const menu: { para: string; texto: string; icone: NomeIcone; perfis: PerfilUsuario[] }[] = [
  { para: caminhos.beneficios, texto: "Benefícios", icone: "presente", perfis: ["admin"] },
  { para: caminhos.importar, texto: "Importar indicadores", icone: "enviar", perfis: ["admin"] },
  { para: caminhos.confirmar, texto: "Confirmar uso", icone: "qr", perfis: ["admin", "confirmador"] },
  { para: caminhos.esg, texto: "Ações ESG", icone: "folha", perfis: ["admin"] },
  { para: caminhos.regras, texto: "Regras", icone: "ajustes", perfis: ["admin"] },
];

/** Moldura das telas logadas: menu lateral (vira faixa no topo no celular). Confirmadores só veem "Confirmar uso". */
export function LayoutAdmin() {
  const { dados: usuario } = useCarregar(obterUsuario);
  const { pathname } = useLocation();
  const navegar = useNavigate();
  const itens = usuario ? menu.filter((m) => m.perfis.includes(usuario.perfil)) : menu;

  if (usuario?.perfil === "confirmador" && pathname !== caminhos.confirmar) return <Navigate to={caminhos.confirmar} replace />;

  async function aoSair() {
    await sair();
    navegar(caminhos.login);
  }

  return (
    <div className="admin">
      <a href="#conteudo" className="pular-link">Pular para o conteúdo</a>
      <aside className="admin-menu">
        <div className="admin-menu__topo">
          <span className="marca">
            <Moeda tamanho={30} />
            <span className="marca__texto">
              <span className="marca__nome">WydenCoin</span>
              <span className="marca__sub">Administração</span>
            </span>
          </span>
          <button type="button" className="botao-icone botao-icone--sem-borda admin-menu__sair" aria-label="Sair" onClick={aoSair}>
            <Icone nome="sair" tamanho={20} />
          </button>
        </div>
        <nav className="admin-menu__nav" aria-label="Administração">
          {itens.map((m) => (
            <NavLink key={m.para} to={m.para} end className="admin-menu__item">
              <Icone nome={m.icone} />
              {m.texto}
            </NavLink>
          ))}
        </nav>
        {usuario && (
          <div className="admin-menu__usuario">
            <b>{usuario.nome}</b>
            <br />
            {usuario.campus}
          </div>
        )}
      </aside>
      <main id="conteudo" className="admin-conteudo">
        <div className="admin-conteudo__largura pilha" style={{ gap: 22 }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
