# portal-admin — WydenCoin

Portal Administrativo em React + TypeScript (Vite). Responsável: **Luiz Felipe**.

```bash
cp .env.example .env.local   # preencha; VITE_USAR_MOCK=true roda sem API nem login
npm ci
npm run dev                  # http://localhost:5173
```

## Pastas

```
src/
  App.tsx                 rotas
  main.tsx
  styles/                 identidade visual: tokens.css (cores, fontes…) e global.css
  components/
    ui/                   componentes da identidade (Botao, Cartao, ValorWc…) — veja docs/IDENTIDADE-VISUAL.md
    layout/               LayoutAdmin (menu lateral; confirmador só vê "Confirmar uso") e RotaProtegida
    dominio/              FormBeneficio, Etapas, LeitorQr (câmera)
  pages/                  uma tela por arquivo + paginas.css
  services/               admin.ts (chamadas à API) e auth.ts (Supabase)
  mocks/dados.ts          dados de exemplo usados com VITE_USAR_MOCK=true
  hooks/useCarregar.ts    carregando / erro / recarregar
  lib/                    api, supabase, config, formatar, ciclo, camera, estilo
  conteudo/textos.ts      nomes exibidos (confirmadores, status, frequências)
  types/dominio.ts        tipos (espelham o banco em camelCase)
  routes/caminhos.ts      endereços das telas
docs/
  IDENTIDADE-VISUAL.md
  design/                 mock-ups exportados do canvas
public/_redirects         faz o Cloudflare Pages servir o index.html em qualquer rota
```

## Telas

| Rota | Tela | API |
| --- | --- | --- |
| `/login` | E-mail e senha (também atrás do Cloudflare Access) | Supabase `signInWithPassword` |
| `/` | Benefícios: tabela, liga/desliga e formulário | `POST /admin/beneficios`, `GET`/`PUT`/`PATCH /admin/beneficios`* |
| `/importar` | Planilha → prévia → aprovar → emitido | `POST /admin/extracoes`, `POST /admin/extracoes/:id/aprovar`, `GET …/previa`* |
| `/confirmar` | Digitar ou ler QR do voucher | `GET /resgates/verificar/:codigo`*, `POST /resgates/confirmar` |
| `/esg` | Ações ESG e validação de participações | `POST /admin/acoes-esg/:id/validar`, listas* |
| `/regras` | Valores das regras com simulação sobre o último ciclo | `GET`/`PUT /admin/regras`* |

\* Rotas propostas, ainda fora do `openapi.yaml`. Estão marcadas como "(proposta)" em `src/services/admin.ts`. O formato das respostas segue `src/types/dominio.ts`: combine com a equipe da API. Também é proposta `GET /admin/me`, que diz se o usuário é admin ou confirmador.

A leitura de QR code usa o `BarcodeDetector` do navegador (Chrome e Edge, inclusive no Android). Onde não existir, o botão "Ler QR code" some e o confirmador digita o código.

Deploy: Cloudflare Pages ligado a este repositório (build `npm run build`, saída `dist`). Cada pull request ganha uma prévia.
