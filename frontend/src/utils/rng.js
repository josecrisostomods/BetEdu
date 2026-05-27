/**
 * rng.js — Utilitário de Aleatoriedade para a TruthBet
 *
 * O Math.random() nativo do JS é um PRNG (Pseudo-Random Number Generator)
 * suficientemente bom para fins educacionais, mas a forma como a maioria
 * dos jogos o aplicava tinha vieses práticos:
 *
 *  1. CRASH: distribuição linear (Math.random() * 8) → crashs concentrados
 *     no meio. Cassinos reais usam distribuição exponencial para que crashs
 *     curtos sejam muito mais frequentes (house edge real).
 *
 *  2. SLOTS: "Near-Miss" fixo em 30% → previsível e uniforme.
 *     Cassinos reais variam a taxa e escondem o NearMiss em clusters.
 *
 *  3. BLACKJACK: Seleção de cartas por índice em array sem embaralhamento
 *     → probabilidades distorcidas (Ás aparece 1/13, correto; mas 10-valor
 *     aparecia 4/13 via repetições no array, o que é CORRETO matematicamente
 *     porém sem limitar o número de aparições por "deck").
 *
 *  4. ROLETA: implementação correta (0 a 36 uniforme), apenas sem a
 *     possibilidade de escolher números individuais.
 *
 * MELHORIAS IMPLEMENTADAS:
 *  - crashPoint() → distribuição exponencial, simulando a House Edge real
 *  - shuffleDeck() → Fisher-Yates com deck de 52 cartas, sem repetição
 *  - nearMissRate() → taxa variável baseada em "sessões", imprevisível
 *  - uniformInt(min, max) → wrapper seguro contra off-by-one
 *  - probability(p) → wrapper semântico para testes de probabilidade
 */

/**
 * Inteiro aleatório uniforme em [min, max] (inclusive dos dois lados).
 */
export const uniformInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

/**
 * Retorna true com probabilidade p (onde 0 <= p <= 1).
 */
export const probability = (p) => Math.random() < p;

/**
 * Gera o ponto de crash usando distribuição EXPONENCIAL.
 *
 * Matematicamente: X = 1 / (1 - U) onde U ~ Uniform(0, 1).
 * Isso gera uma cauda longa → a maioria dos crashes ocorre cedo
 * (house edge alto), mas ocasionalmente o multiplicador vai longe
 * (cria o FOMO). É exatamente como Crash games reais funcionam.
 *
 * Intervalo garantido: [1.0, MAX_MULTIPLIER]
 */
export const crashPoint = (houseEdge = 0.04, maxMultiplier = 25.0) => {
  // Crash instantâneo (1.00x) com probabilidade = houseEdge
  if (probability(houseEdge)) return 1.0;

  // Distribuição exponencial: quanto menor U, maior o crash point
  const u = Math.random();
  // Escala para [1.01, maxMultiplier]
  const raw = 1 / (1 - u * (1 - houseEdge));
  return parseFloat(Math.min(raw, maxMultiplier).toFixed(2));
};

/**
 * Embaralha um baralho completo de 52 cartas usando Fisher-Yates.
 * Cada carta tem um valor (1-11) refletindo o Blackjack padrão.
 * Ases são representados como 11 (o hook trata a conversão para 1).
 *
 * Returns: array de 52 números.
 */
export const createShuffledDeck = () => {
  // Valores de cada carta: 2-9 = face value, 10/J/Q/K = 10, Ás = 11
  const suits = 4; // copas, ouros, espadas, paus
  const ranks = [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10, 10, 11]; // 13 ranks

  const deck = [];
  for (let s = 0; s < suits; s++) {
    for (const rank of ranks) {
      deck.push(rank);
    }
  }

  // Fisher-Yates shuffle — O(n), sem viés
  for (let i = deck.length - 1; i > 0; i--) {
    const j = uniformInt(0, i);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return deck;
};

/**
 * Gera uma taxa de Near-Miss para o Caça-Níqueis.
 * Varia entre sessões para ser imprevisível ao usuário
 * (range: 20% a 45%, centrado em ~30%).
 */
export const nearMissRate = () => {
  // Sorteamos a própria taxa a cada spin para simular
  // os "clusters" de near-misses dos slots reais
  return 0.20 + Math.random() * 0.25; // [0.20, 0.45]
};

/**
 * Seleciona um elemento aleatório de um array.
 */
export const pickRandom = (arr) => arr[uniformInt(0, arr.length - 1)];

/**
 * Gera o resultado da Roleta Europeia (0-36) com distribuição uniforme.
 * Retorna { number, color }.
 */
const RED_NUMBERS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);

export const rouletteResult = () => {
  const number = uniformInt(0, 36);
  let color;
  if (number === 0)              color = 'GREEN';
  else if (RED_NUMBERS.has(number)) color = 'RED';
  else                           color = 'BLACK';
  return { number, color };
};

/**
 * Gera os resultados dos 3 cilindros do Slot.
 * Aplica a taxa de Near-Miss de forma controlada.
 *
 * Returns: { reels: string[], isNearMiss: boolean, isWin: boolean }
 */
export const slotsResult = (symbols) => {
  const rate = nearMissRate();
  const isNearMiss = probability(rate);

  let reels;
  if (isNearMiss) {
    // Dois iguais + um diferente (forçado nas posições 0 e 1)
    const main   = pickRandom(symbols);
    const others = symbols.filter(s => s !== main);
    const third  = pickRandom(others.length > 0 ? others : symbols);
    // Randomiza qual rolo fica diferente (aumenta a imprevisibilidade)
    const differentPos = uniformInt(0, 2);
    reels = [main, main, main];
    reels[differentPos] = third;
  } else {
    reels = [pickRandom(symbols), pickRandom(symbols), pickRandom(symbols)];
  }

  const isWin = reels[0] === reels[1] && reels[1] === reels[2];

  return { reels, isNearMiss: isNearMiss && !isWin, isWin };
};
