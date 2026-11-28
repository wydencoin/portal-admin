# Identidade visual WydenCoin

Esta pasta de código segue os mock-ups em `docs/design/` (exportados do canvas de design). O mesmo conjunto de arquivos existe nos dois portais (`portal-aluno` e `portal-admin`): **se mudar um, copie para o outro**.

## Onde está cada coisa

| Arquivo | O que tem |
| --- | --- |
| `src/styles/tokens.css` | Cores, fontes, tamanhos, raios e espaços em variáveis CSS (`--cor-primaria`, `--fonte-titulo`…). É o único lugar onde aparece um código de cor. |
| `src/styles/global.css` | Reset, tipografia base, foco visível e utilitários de layout (`.pilha`, `.linha`, `.grade`, `.dividir`). |
| `src/components/ui/` | Componentes da identidade: `Botao`, `BotaoLink`, `Cartao`, `Selo`, `ValorWc`, `Moeda`, `Icone`, `Campo`, `CampoSelecao`, `CampoTexto`, `Interruptor`, `Pilulas`, `Abas`, `Estatistica`, `Aviso`, `CabecalhoPagina`, `BarraProgresso`, `Carregando`, `ErroCarga`. Estilos em `ui.css`. |

## Cores

| Uso | Token | Valor |
| --- | --- | --- |
| Marca (botões, links, selecionado) | `--cor-primaria` | `#0F5C4A` |
| Cabeçalho e menu | `--cor-primaria-escura` | `#0F3D33` |
| Fundo de destaque suave | `--cor-primaria-clara` | `#E3F0EB` |
| **Só para moeda (WC)** | `--cor-moeda` / `-escura` / `-clara` | `#E8A33D` / `#7A4E00` / `#FDF1D8` |
| Texto | `--cor-tinta` / `--cor-texto-suave` | `#13201C` / `#56625C` |
| Fundo da página | `--cor-fundo` | `#F4F6F3` |
| Erro / Info | `--cor-erro` / `--cor-info` | `#B3261E` / `#1E5AA8` |

Todos os pares texto/fundo passam no contraste WCAG AA (4,5:1).

## Tipografia

- Títulos: **Space Grotesk** 600–700.
- Texto: **Inter** 400–700, base 15 px.
- Carregadas do Google Fonts no `index.html`.

## Regras de uso

- Dourado só no que é moeda: valores em WC (`<ValorWc>`), o símbolo (`<Moeda>`) e a pílula de saldo.
- Ícones de traço via `<Icone nome="…">`, sem emoji. Botão só com ícone precisa de `aria-label`.
- Alvos de toque com no mínimo 44 px (já embutido em `.botao`, `.pilula`, `.aba`).
- Layout responsivo sem largura fixa: use `.grade` (com `gradeMin(px)`) e `.dividir` (principal + lateral, que empilham no celular). Tabelas largas vão dentro de `.tabela-rolagem`.
