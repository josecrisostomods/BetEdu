// Dados FALSOS do modo demo local (nunca vão para o Supabase real).
// Simula jogadores seguindo as MESMAS regras dos jogos do BetEdu:
//   CRASH      → crashPoint() de utils/rng.js (house edge 4%, máx 25x), saque no alvo escolhido
//   ROULETTE   → roleta europeia 0-36; cor/metades pagam 2x, dúzias 3x, número 36x
//   SLOTS      → distribuição de vitórias do useSlotsLogic (RTP ≈ 96%) + near-miss 20-45%
//   SPORTS     → odds e probabilidades reais dos mercados do useSportsLogic (com overround)
//   BLACKJACK  → natural paga 2.5x, vitória 2x, empate devolve 1x
//   TIGER_FORTUNE → tabela de pesos/multiplicadores do useTigerFortuneLogic
// Gatilhos psicológicos seguem as condições dos hooks (4 perdas na roleta, martingale,
// near-miss, odds, e os globais SUNK_COST / LOSS_CHASING / OPTIMISM_BIAS).

const GAMES = ['CRASH', 'ROULETTE', 'SLOTS', 'TIGER_FORTUNE', 'SPORTS', 'BLACKJACK'];
const INITIAL = 1000;
const DAY = 86400_000;

// PRNG com semente: mesmos dados a cada recarga
const makeRand = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const round2 = (n) => Math.round(n * 100) / 100;

// ── Regras reais de cada jogo ────────────────────────────────────────
const crashPoint = (rand, houseEdge = 0.04, max = 25) => {
  if (rand() < houseEdge) return 1.0;
  const raw = 1 / (1 - rand() * (1 - houseEdge));
  return round2(Math.min(raw, max));
};

const ROULETTE_BETS = [
  { id: 'RED', p: 18 / 37, mult: 2 },
  { id: 'BLACK', p: 18 / 37, mult: 2 },
  { id: '1-18', p: 18 / 37, mult: 2 },
  { id: '19-36', p: 18 / 37, mult: 2 },
  { id: '1-12', p: 12 / 37, mult: 3 },
  { id: '13-24', p: 12 / 37, mult: 3 },
  { id: '25-36', p: 12 / 37, mult: 3 },
  { id: 'NUMBER', p: 1 / 37, mult: 36 },
];

const SLOT_WINS = [
  { mult: 50, p: 0.001 },
  { mult: 20, p: 0.004 },
  { mult: 10, p: 0.012 },
  { mult: 5, p: 0.055 },
  { mult: 3, p: 0.145 },
];

const SPORTS_OPTIONS = [
  { odds: 2.12, p: 0.45, market: 'matchOdds' }, { odds: 3.4, p: 0.28, market: 'matchOdds' }, { odds: 3.53, p: 0.27, market: 'matchOdds' },
  { odds: 1.83, p: 0.52, market: 'total' }, { odds: 1.98, p: 0.48, market: 'total' },
  { odds: 1.85, p: 0.51, market: 'matchOdds' }, { odds: 2.05, p: 0.49, market: 'matchOdds' },
  { odds: 1.9, p: 0.5, market: 'total' },
  { odds: 1.55, p: 0.61, market: 'matchOdds' }, { odds: 2.65, p: 0.39, market: 'matchOdds' },
];

// Distribuição por rodada do Tiger Fortune (RTP ≈ 92%)
const TIGER_OUTCOMES = [
  { mult: 40, p: 0.005 }, { mult: 10, p: 0.02 }, { mult: 4, p: 0.055 }, { mult: 2, p: 0.15 },
];

const pickFrom = (rand, table) => {
  let u = rand();
  for (const row of table) { if (u < row.p) return row; u -= row.p; }
  return null;
};

// Resolve uma rodada → { mult (retorno bruto / aposta), extra: { nearMiss, ... } }
const playRound = (rand, game, ctx) => {
  switch (game) {
    case 'CRASH': {
      const target = ctx.crashTargets[Math.floor(rand() * ctx.crashTargets.length)];
      const crash = crashPoint(rand);
      return { mult: crash >= target ? target : 0 };
    }
    case 'ROULETTE': {
      const bet = ROULETTE_BETS[Math.floor(rand() * ROULETTE_BETS.length)];
      return { mult: rand() < bet.p ? bet.mult : 0 };
    }
    case 'SLOTS': {
      const win = pickFrom(rand, SLOT_WINS);
      const nearMiss = !win && rand() < 0.2 + rand() * 0.25;
      return { mult: win ? win.mult : 0, nearMiss };
    }
    case 'SPORTS': {
      const opt = SPORTS_OPTIONS[Math.floor(rand() * SPORTS_OPTIONS.length)];
      return { mult: rand() < opt.p ? opt.odds : 0, option: opt };
    }
    case 'BLACKJACK': {
      const u = rand();
      if (u < 0.045) return { mult: 2.5 };
      if (u < 0.445) return { mult: 2 };
      if (u < 0.53) return { mult: 1 };
      return { mult: 0 };
    }
    case 'TIGER_FORTUNE': {
      const win = pickFrom(rand, TIGER_OUTCOMES);
      return { mult: win ? win.mult : 0, nearMiss: !win && rand() < 0.25 };
    }
    default:
      return { mult: 0 };
  }
};

// ── Perfis de comportamento dos jogadores falsos ─────────────────────
const PLAYERS = [
  { name: 'teste_ana',    plays: 380, base: 20, lossMult: 2,   winMult: 1,   fav: { CRASH: 5, ROULETTE: 2, SLOTS: 2, SPORTS: 1 }, crash: [1.5, 2, 2, 3], seed: 11 },   // martingale
  { name: 'teste_bruno',  plays: 300, base: 15, lossMult: 1,   winMult: 1,   fav: { SLOTS: 5, TIGER_FORTUNE: 4, ROULETTE: 1 },    crash: [2],            seed: 22 },   // fã de slots
  { name: 'teste_carla',  plays: 240, base: 15, lossMult: 1.5, winMult: 1.5, fav: { ROULETTE: 5, BLACKJACK: 3, SPORTS: 1 },       crash: [2],            seed: 33 },   // roleta
  { name: 'teste_diego',  plays: 420, base: 10, lossMult: 1,   winMult: 1,   fav: { CRASH: 6, SPORTS: 2, BLACKJACK: 1 },          crash: [3, 5, 10, 20], seed: 44 },   // caçador de multiplicador
  { name: 'teste_elisa',  plays: 180, base: 25, lossMult: 1,   winMult: 1,   fav: { SPORTS: 5, BLACKJACK: 3, CRASH: 1 },          crash: [1.5, 2],       seed: 55 },   // cautelosa
  { name: 'teste_felipe', plays: 350, base: 20, lossMult: 2,   winMult: 1.5, fav: { TIGER_FORTUNE: 4, CRASH: 3, SLOTS: 3, ROULETTE: 2, BLACKJACK: 2, SPORTS: 2 }, crash: [2, 5], seed: 66 }, // arrojado
  { name: 'teste_gabi',   plays: 160, base: 12, lossMult: 1,   winMult: 1,   fav: { SLOTS: 3, SPORTS: 3, CRASH: 2, BLACKJACK: 2 }, crash: [1.5, 2, 3],   seed: 77 },   // casual
  { name: 'teste_hugo',   plays: 400, base: 15, lossMult: 2,   winMult: 1,   fav: { BLACKJACK: 5, ROULETTE: 3, CRASH: 3, TIGER_FORTUNE: 2 }, crash: [2, 3, 5], seed: 88 }, // martingale pesado
];

const weightedPick = (rand, fav) => {
  const entries = GAMES.map((g) => [g, fav[g] || 0.4]);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let u = rand() * total;
  for (const [g, w] of entries) { if (u < w) return g; u -= w; }
  return entries[0][0];
};

export const buildDemoData = () => {
  const now = Date.now();
  const profiles = [];
  const bets = [];
  const triggers = [];
  const history = [];

  PLAYERS.forEach((cfg, idx) => {
    const rand = makeRand(cfg.seed);
    const id = `fake-user-${idx + 1}`;
    const ctx = { crashTargets: cfg.crash };

    // Sessões distribuídas nos últimos 14 dias
    const sessions = 9 + Math.floor(rand() * 6);
    const perSession = Math.ceil(cfg.plays / sessions);
    let t = now - 14 * DAY + rand() * 0.4 * DAY;

    let balance = INITIAL;
    let lastBet = cfg.base;
    let lastResult = null;
    let rouletteLossStreak = 0;
    let winStreak = 0;
    const last4 = [];
    let plays = 0;
    const once = { SUNK_COST: false, LOSS_CHASING: false, OPTIMISM_BIAS: false };

    const addTrigger = (type, game, description) => {
      triggers.push({ id: `${id}-t${triggers.length}`, user_id: id, trigger_type: type, game_type: game, description, created_at: new Date(t).toISOString() });
    };

    for (let s = 0; s < sessions && plays < cfg.plays && balance >= 5; s++) {
      const firedInSession = new Set();
      const fire = (type, game, desc, chance = 1) => {
        const key = `${game}:${type}`;
        if (firedInSession.has(key) || rand() > chance) return;
        firedInSession.add(key);
        addTrigger(type, game, desc);
      };

      for (let i = 0; i < perSession && plays < cfg.plays && balance >= 5; i++) {
        const game = weightedPick(rand, cfg.fav);

        // Tamanho da aposta: segue o comportamento do jogador (martingale / hot hand)
        let amount = cfg.base;
        if (lastResult === 'LOSS') amount = lastBet * cfg.lossMult;
        else if (lastResult === 'WIN' && winStreak >= 2) amount = lastBet * cfg.winMult;
        else amount = cfg.base;
        // Limite realista: ninguém aposta mais que ~15% da banca de uma vez
        amount = round2(Math.min(Math.max(amount, cfg.base), Math.max(cfg.base, balance * 0.15), balance, 300));
        if (amount < 1) break;

        const out = playRound(rand, game, ctx);
        const gross = round2(amount * out.mult);
        const pnl = round2(gross - amount);
        const result = pnl > 0 ? 'WIN' : pnl === 0 ? 'DRAW' : 'LOSS';
        balance = round2(balance + pnl);
        plays += 1;
        t += (20 + rand() * 120) * 1000; // 20s a 2min entre rodadas

        const created_at = new Date(t).toISOString();
        bets.push({ id: `${id}-b${bets.length}`, user_id: id, game_type: game, bet_amount: amount, result, multiplier: out.mult, pnl, balance_after: balance, created_at });
        history.push({ user_id: id, balance, game_type: game, created_at });

        // ── Gatilhos por jogo (mesmas condições dos hooks) ──
        if (game === 'ROULETTE') {
          rouletteLossStreak = result === 'LOSS' ? rouletteLossStreak + 1 : 0;
          if (rouletteLossStreak >= 4) { fire('GAMBLERS_FALLACY', 'ROULETTE', 'Acumulou 4 perdas seguidas apostando na roleta'); rouletteLossStreak = 0; }
          fire('ILLUSION_OF_CONTROL', 'ROULETTE', 'Mudou a aposta muitas vezes antes de girar', 0.06);
        }
        if (game === 'SLOTS' && out.nearMiss) fire('NEAR_MISS', 'SLOTS', 'Recebeu um quase-ganho com dois simbolos alinhados e uma perda completa', 0.35);
        if (game === 'TIGER_FORTUNE' && out.nearMiss) fire('NEAR_MISS', 'TIGER_FORTUNE', 'Viu uma linha quase completa no Tiger Fortune', 0.5);
        if (game === 'CRASH') fire('FOMO', 'CRASH', 'Viu apostadores ficticios sacando antes do crash e recebeu alerta de prova social', 0.12);
        if (game === 'BLACKJACK') {
          if (lastResult === 'LOSS' && amount >= lastBet * 2) fire('MARTINGALE', 'BLACKJACK', 'Dobrou a aposta apos uma perda');
          if (winStreak >= 3 && amount > lastBet) fire('HOT_HAND', 'BLACKJACK', 'Aumentou a aposta apos multiplas vitorias seguidas');
        }
        if (game === 'SPORTS' && out.option) {
          const o = out.option;
          if (o.market === 'matchOdds') {
            fire('OVERROUND_BLINDNESS', 'SPORTS', 'Selecionou uma odd antes de reconhecer o overround do mercado', 0.5);
            fire('RECENCY_BIAS', 'SPORTS', 'Selecionou resultado final; forma recente e narrativa podem pesar mais que a probabilidade base', 0.4);
          }
          if (o.odds <= 2.15) fire('CONFIRMATION_BIAS', 'SPORTS', 'Selecionou uma opcao de baixa odd que pode reforcar narrativa de favorito', 0.4);
          if (o.odds >= 3) fire('ODDS_ANCHORING', 'SPORTS', 'Selecionou uma odd alta; o retorno potencial pode ancorar a atencao', 0.6);
        }

        // ── Gatilhos globais (useGlobalBiases): disparam uma vez por usuário ──
        last4.push(balance); if (last4.length > 4) last4.shift();
        if (!once.SUNK_COST && balance < INITIAL * 0.5) { once.SUNK_COST = true; addTrigger('SUNK_COST', 'GLOBAL', 'Usuario perdeu mais de 50% do saldo e continuou jogando'); }
        if (!once.LOSS_CHASING && last4.length === 4 && last4.every((b, k) => k === 0 || last4[k - 1] > b)) { once.LOSS_CHASING = true; addTrigger('LOSS_CHASING', 'GLOBAL', 'Sequencia de multiplas perdas consecutivas no saldo global'); }
        if (!once.OPTIMISM_BIAS && plays >= 3 && balance > INITIAL * 1.15) { once.OPTIMISM_BIAS = true; addTrigger('OPTIMISM_BIAS', 'GLOBAL', 'Saldo subiu rapidamente e pode induzir confianca excessiva'); }

        winStreak = result === 'WIN' ? winStreak + 1 : 0;
        lastResult = result;
        lastBet = amount;
      }
      t += (0.5 + rand() * 1.2) * DAY; // intervalo entre sessões
    }

    profiles.push({
      id, username: cfg.name, role: 'USER', balance, initial_balance: INITIAL,
      created_at: new Date(now - 15 * DAY + idx * 3600_000).toISOString(),
    });
  });

  // Mais recentes primeiro, como o painel pede (order created_at desc)
  const byDateDesc = (a, b) => (a.created_at < b.created_at ? 1 : -1);
  bets.sort(byDateDesc);
  triggers.sort(byDateDesc);

  return { profiles, bets, triggers, history };
};
