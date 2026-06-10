# BetEdu

BetEdu e uma plataforma educacional para simular jogos de apostas com saldo ficticio, tutoriais e explicacoes matematicas. A proposta nao e operar apostas reais: o projeto existe para mostrar, de forma visual e pratica, como RTP, margem da casa, overround, volatilidade e gatilhos psicologicos influenciam a experiencia do usuario.

> Aviso importante: esta documentacao nao e parecer juridico. As referencias reguladoras foram usadas para orientar transparencia, simulacao e linguagem educacional. Qualquer operacao real de apostas no Brasil exige analise juridica, autorizacao, certificacao e cumprimento integral das normas vigentes.

## Objetivo educacional

O projeto mostra que jogos de azar podem parecer simples e bonitos, mas possuem vantagem matematica embutida. Cada jogo foi ajustado para exibir a margem esperada da casa e para ensinar o usuario a interpretar risco antes de apostar, mesmo usando dinheiro ficticio.

Pontos trabalhados:

- Carteira virtual para simular perdas e ganhos sem dinheiro real.
- Historico e dashboard para acompanhar comportamento da banca.
- Tutoriais por jogo explicando regras, risco e gatilhos.
- Cartoes de "Padrao de mercado regulado" com RTP e margem da casa.
- Alertas sobre quase-vitoria, FOMO, volatilidade e falacia do apostador.

## Jogos disponiveis

| Jogo | Rota | Foco educacional |
| --- | --- | --- |
| Dashboard | `/` | Saldo, historico e leitura de desempenho |
| Crash | `/crash` | Saque antes da quebra, pressao do multiplicador e FOMO |
| Roleta | `/roulette` | Efeito do zero verde e vantagem matematica fixa |
| Slots | `/slots` | RTP, quase-vitoria e volatilidade |
| Tiger Fortune | `/tiger-fortune` | Slot 3x3 inspirado no "tigrinho", com Wild e linhas de premio |
| Esportes | `/sports` | Odds, probabilidade implicita e overround |
| Blackjack | `/blackjack` | Decisao do jogador, risco de estourar e margem baixa com boa estrategia |

## Padroes matematicos implementados

Os jogos foram ajustados para se aproximarem de padroes competitivos comuns em casas e provedores regulamentados, em vez de usar margens excessivas. A regra geral usada na interface e:

`margem da casa = 100% - RTP`

| Jogo | RTP exibido | Margem exibida | Implementacao |
| --- | ---: | ---: | --- |
| Slots | 96% | 4% | Distribuicao controlada por simbolo em `frontend/src/hooks/useSlotsLogic.js` |
| Tiger Fortune | 96% | 4% | Distribuicao controlada por linhas em `frontend/src/hooks/useTigerFortuneLogic.js` |
| Crash | 97% | 3% | Parametro de margem no ponto de quebra em `frontend/src/hooks/useCrashLogic.js` |
| Roleta europeia | 97,3% | 2,7% | Baseada em roleta de zero unico |
| Blackjack | ~99% | ~1% | Valor aproximado; depende das decisoes do jogador e regras da mesa |
| Esportes | ~95% | ~5% | Odds ajustadas para overround de aproximadamente 5% |

### Calculos usados

Slots:

```text
0,001 * 50x + 0,004 * 20x + 0,012 * 10x + 0,055 * 5x + 0,145 * 3x = 0,96
```

Tiger Fortune:

```text
0,004 * 40x + 0,02 * 10x + 0,06 * 4x + 0,18 * 2x = 0,96
```

Esportes:

```text
probabilidade implicita = 100 / odd decimal
overround = soma das probabilidades implicitas - 100
```

As odds atuais dos mercados esportivos ficam proximas de 5% de overround:

- Resultado final: ~4,9%
- Mais/Menos 2.5 gols: ~5,1%
- Ambos marcam: ~5,0%

## Melhorias visuais e mobile

Foram aplicadas melhorias para remover o fundo branco, deixar os jogos mais bonitos e adaptar a experiencia para celular.

Principais pontos:

- Tema escuro aplicado em `html`, `body` e `#root`.
- Cards, paineis e maquinas de jogo com visual mais consistente.
- Slots e Tiger Fortune com apresentacao mais rica e educativa.
- Blackjack recebeu cartas e mesa com contraste mais premium.
- Sports recebeu boletim responsivo e leitura clara de overround.
- Modal de tutorial ajustado para nao causar rolagem horizontal.
- Validacao em viewport mobile de 390px sem overflow horizontal.

## Componentes adicionados

| Arquivo | Funcao |
| --- | --- |
| `frontend/src/components/GameTutorial.jsx` | Modal reutilizavel de tutorial dos jogos |
| `frontend/src/components/gameTutorials.js` | Conteudo dos tutoriais por jogo |
| `frontend/src/components/GameMathBadge.jsx` | Card de RTP/margem usado nos jogos |
| `frontend/src/components/TigerFortuneGame.jsx` | Interface do novo jogo Tiger Fortune |
| `frontend/src/hooks/useTigerFortuneLogic.js` | Logica matematica e educativa do Tiger Fortune |

## Modo demo local

O frontend possui fallback de Supabase em `frontend/src/lib/supabase.js`. Quando `VITE_SUPABASE_URL` ou `VITE_SUPABASE_ANON_KEY` nao existem, o app usa um usuario demo local para evitar tela branca durante testes.

Esse fallback e util para desenvolvimento, mas nao substitui uma configuracao real de autenticacao, banco e politicas de seguranca.

## Como rodar

### Frontend local

```bash
cd frontend
npm install
npm run dev
```

URL padrao do Vite:

```text
http://localhost:5173
```

### Build de producao

```bash
cd frontend
npm run build
```

### Docker

Na raiz do projeto:

```bash
docker-compose up --build -d
```

Servicos esperados:

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080`

Para parar:

```bash
docker-compose down
```

## Testes Automatizados e Validação Matemática

Para garantir que as margens da casa e probabilidades estejam rigorosamente corretas, implementamos uma suite de testes automatizados utilizando **Vitest** (`frontend/src/utils/rng.test.js`). 

Esses testes validam estatisticamente:
- **Distribuição Exponencial (Crash)**: Assegura o house edge forçado (crashes instantâneos em 1.00x) e a curva de probabilidade simulada de mercado.
- **Fisher-Yates Shuffle (Blackjack)**: Assegura a integridade do baralho com 52 cartas sem repetições anômalas e as proporções de figuras/pontos.
- **Probabilidades Fixas (Slots e Tiger)**: Valida que a distribuição de *Near-Misses* (Quase-Ganhos) oscila de forma dinâmica (20% a 45%) sem gerar vitórias indesejadas, além do RTP emulado de ~96%.
- **Roleta Europeia**: Testes de proporções garantindo os ranges corretos de pretos, vermelhos e o zero verde, assegurando o House Edge mecânico de 2,7%.

Comandos disponíveis para rodar a suíte:
```bash
npm run test
```

## Validação manual e build

Na ultima rodada de ajustes:

- `npm run build` passou.
- `npm run test` aprovado com 100% de precisão probabilística.
- Proteção contra "Race Conditions" (Spam de cliques) adicionada nos *Hooks* de todos os jogos.
- Interface validada para impedir dupla aposta simultânea a Modais Educacionais (Viéses).
- Navegador local validado em todas as rotas e viewport mobile.

## Fontes consultadas

### Regulacao brasileira

- Ministerio da Fazenda: [Portaria com regras para jogos on-line](https://www.gov.br/fazenda/pt-br/assuntos/noticias/2024/julho/ministerio-da-fazenda-publica-portaria-com-regras-para-jogos-on-line). A materia informa que jogos on-line devem ter quota fixa, aleatoriedade, tabelas de pagamento antes da aposta e certificacao para oferta no Brasil.
- Planalto: [Lei nº 14.790, de 29 de dezembro de 2023](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14790.htm). Marco legal das apostas de quota fixa no Brasil.
- Diario Oficial da Uniao: [Portaria SPA/MF nº 1.207, de 29 de julho de 2024](https://www.in.gov.br/en/web/dou/-/portaria-spa/mf-n-1.207-de-29-de-julho-de-2024-575498462). Norma tecnica citada pelo Ministerio da Fazenda para jogos on-line e estudio ao vivo.

### Matematica e padroes de mercado

- [Mathematics of bookmaking](https://en.wikipedia.org/wiki/Mathematics_of_bookmaking). Referencia para probabilidade implicita, book acima de 100% e overround.
- [Roulette - House edge](https://en.wikipedia.org/wiki/Roulette#House_edge). Referencia para vantagem da roleta europeia de zero unico, aproximadamente 2,70%.
- [Gambling mathematics](https://en.wikipedia.org/wiki/Gambling_mathematics). Referencia geral para house edge, RTP publicado de slots e blackjack com margem baixa sob estrategia basica.
- [What is House Edge and RTP?](https://nypost.com/2024/04/15/house-edge/). Referencia publica sobre relacao entre RTP e margem da casa, slots em torno de 95%+ e blackjack com RTP proximo de 99,5% sob estrategia basica.
- [Best Pragmatic Play slots](https://www.thesun.co.uk/betting/37764814/best-pragmatic-play-slots/). Referencia de mercado para slots Pragmatic Play com RTP frequentemente acima de 96%.
- [Fortune Tiger](https://pt.wikipedia.org/wiki/Fortune_Tiger). Referencia publica sobre o jogo conhecido como "tigrinho" e mencao a RTP aproximado de 96%. Para uso real, o RTP deve ser sempre confirmado no paytable oficial do provedor e na certificacao do operador.

## Escopo atual

O BetEdu continua sendo simulador educacional com saldo ficticio. Antes de qualquer uso comercial ou ambiente real, seriam necessarios pelo menos:

- Remover modo demo e configurar autenticacao real.
- Validar backend, banco, auditoria e seguranca.
- Certificacao tecnica dos jogos.
- Politicas de jogo responsavel e verificacao de idade/identidade.
- Revisao juridica completa para aderencia a Lei nº 14.790/2023 e portarias da SPA/MF.
