import { BotaoLink, CabecalhoPagina } from "../components/ui";
import { caminhos } from "../routes/caminhos";

export default function NaoEncontrada() {
  return (
    <>
      <CabecalhoPagina titulo="Página não encontrada" descricao="O endereço pode ter mudado ou não existir." />
      <div><BotaoLink para={caminhos.beneficios} icone="inicio">Voltar ao início</BotaoLink></div>
    </>
  );
}
