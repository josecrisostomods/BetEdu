# BetEdu Frontend

Frontend React/Vite da plataforma educacional BetEdu.

## Stack

- React 19
- Vite
- Bootstrap
- Zustand
- Framer Motion
- Recharts
- Lucide React
- React Router DOM

## Rodar localmente

```bash
npm install
npm run dev
```

URL padrao:

```text
http://localhost:5173
```

## Build

```bash
npm run build
```

O Vite pode avisar que o bundle esta acima de 500 kB. Isso e um alerta de performance, nao um erro de build.

## Rotas principais

| Rota | Tela |
| --- | --- |
| `/` | Dashboard |
| `/crash` | Crash |
| `/roulette` | Roleta |
| `/slots` | Slots |
| `/tiger-fortune` | Tiger Fortune |
| `/sports` | Apostas esportivas simuladas |
| `/blackjack` | Blackjack |
| `/profile` | Perfil |
| `/admin` | Painel admin |

## Arquivos importantes

| Arquivo | Funcao |
| --- | --- |
| `src/App.jsx` | Rotas e layout autenticado |
| `src/index.css` | Tema global, sidebar, topbar e responsividade base |
| `src/components/Games.css` | Visual e responsividade dos jogos |
| `src/components/GameTutorial.jsx` | Modal reutilizavel de tutorial |
| `src/components/gameTutorials.js` | Conteudo dos tutoriais |
| `src/components/GameMathBadge.jsx` | Card de RTP/margem |
| `src/lib/supabase.js` | Cliente Supabase com fallback demo local |
| `src/store/useWalletStore.js` | Saldo ficticio e historico de apostas |

## Matematica exibida na interface

| Jogo | RTP | Margem |
| --- | ---: | ---: |
| Slots | 96% | 4% |
| Tiger Fortune | 96% | 4% |
| Crash | 97% | 3% |
| Roleta europeia | 97,3% | 2,7% |
| Blackjack | ~99% | ~1% |
| Esportes | ~95% | ~5% |

Detalhes e fontes ficam no `README.md` da raiz do projeto.

## Validacao visual recomendada

Depois de mexer em jogos ou layout:

1. Rodar `npm run build`.
2. Abrir `/sports`, `/slots`, `/tiger-fortune`, `/crash`, `/roulette` e `/blackjack`.
3. Conferir desktop e mobile.
4. Verificar se nao ha fundo branco, tela em branco ou rolagem horizontal.
