import { useCallback, useMemo, useState } from 'react';
import useWalletStore from '../store/useWalletStore';
import useAuthStore from '../store/useAuthStore';
import useTriggerStore from '../store/useTriggerStore';

export const TIGER_SYMBOLS = [
  { id: 'TIGER', symbol: '🐯', label: 'Tigre Wild', multiplier: 40, weight: 4 },
  { id: 'GOLD', symbol: '🧧', label: 'Envelope dourado', multiplier: 10, weight: 8 },
  { id: 'COIN', symbol: '🪙', label: 'Moeda', multiplier: 4, weight: 14 },
  { id: 'LANTERN', symbol: '🏮', label: 'Lanterna', multiplier: 2, weight: 18 },
  { id: 'ORANGE', symbol: '🍊', label: 'Laranja', multiplier: 0, weight: 24 },
  { id: 'BAMBOO', symbol: '🎋', label: 'Bambu', multiplier: 0, weight: 32 },
];

const PAYLINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

// Expected RTP: 0.004*40 + 0.02*10 + 0.06*4 + 0.18*2 = 96%.
const WIN_DISTRIBUTION = [
  { symbolId: 'TIGER', probability: 0.004 },
  { symbolId: 'GOLD', probability: 0.02 },
  { symbolId: 'COIN', probability: 0.06 },
  { symbolId: 'LANTERN', probability: 0.18 },
];

const paidSymbolIds = new Set(WIN_DISTRIBUTION.map((item) => item.symbolId));
const symbolById = Object.fromEntries(TIGER_SYMBOLS.map((item) => [item.id, item]));
const fillerSymbols = TIGER_SYMBOLS.filter((item) => !paidSymbolIds.has(item.id));

const randomFillerSymbol = () => fillerSymbols[Math.floor(Math.random() * fillerSymbols.length)];
const randomPayline = () => PAYLINES[Math.floor(Math.random() * PAYLINES.length)];

const evaluateLine = (grid, line) => {
  const lineSymbols = line.map((index) => grid[index]);
  const nonWildSymbols = lineSymbols.filter((item) => item.id !== 'TIGER');
  const targetSymbol = nonWildSymbols[0] || symbolById.TIGER;
  const isWinningLine = targetSymbol.multiplier > 0
    && lineSymbols.every((item) => item.id === targetSymbol.id || item.id === 'TIGER');

  if (!isWinningLine) return null;

  const allWild = lineSymbols.every((item) => item.id === 'TIGER');
  const symbol = allWild ? symbolById.TIGER : targetSymbol;

  return {
    line,
    symbol,
    multiplier: symbol.multiplier,
  };
};

const evaluateGrid = (grid) => PAYLINES.map((line) => evaluateLine(grid, line)).filter(Boolean);

const createLossGrid = () => {
  let grid = Array.from({ length: 9 }, randomFillerSymbol);
  let guard = 0;
  while (evaluateGrid(grid).length > 0 && guard < 20) {
    grid = Array.from({ length: 9 }, randomFillerSymbol);
    guard += 1;
  }
  return grid;
};

const createWinningGrid = (symbolId) => {
  let grid = createLossGrid();
  const line = randomPayline();
  const symbol = symbolById[symbolId];

  line.forEach((index) => {
    grid[index] = symbol;
  });

  if (symbolId !== 'TIGER' && Math.random() < 0.22) {
    const wildIndex = line[Math.floor(Math.random() * line.length)];
    grid[wildIndex] = symbolById.TIGER;
  }

  return grid;
};

const createNearMissGrid = () => {
  const grid = createLossGrid();
  const line = randomPayline();
  const symbol = symbolById[WIN_DISTRIBUTION[Math.floor(Math.random() * WIN_DISTRIBUTION.length)].symbolId];
  const missIndex = line[Math.floor(Math.random() * line.length)];

  line.forEach((index) => {
    grid[index] = index === missIndex ? randomFillerSymbol() : symbol;
  });

  return grid;
};

const createMarketTigerResult = () => {
  let cursor = Math.random();

  for (const item of WIN_DISTRIBUTION) {
    cursor -= item.probability;
    if (cursor <= 0) {
      return { grid: createWinningGrid(item.symbolId), isNearMiss: false };
    }
  }

  const isNearMiss = Math.random() < 0.24;
  return {
    grid: isNearMiss ? createNearMissGrid() : createLossGrid(),
    isNearMiss,
  };
};

export const useTigerFortuneLogic = () => {
  const [grid, setGrid] = useState(() => createLossGrid());
  const [betAmount, setBetAmount] = useState(10);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winningLines, setWinningLines] = useState([]);
  const [lastMultiplier, setLastMultiplier] = useState(0);
  const [resultMessage, setResultMessage] = useState('Escolha o valor e gire para iniciar.');
  const [showVolatilityAlert, setShowVolatilityAlert] = useState(false);
  const [lossStreak, setLossStreak] = useState(0);
  const [nearMissCount, setNearMissCount] = useState(0);

  const { recordBet, recordWin } = useWalletStore();
  const { profile } = useAuthStore();
  const recordTrigger = useTriggerStore(s => s.recordTrigger);

  const tigerCount = useMemo(() => grid.filter((item) => item.id === 'TIGER').length, [grid]);
  const highlightedIndexes = useMemo(
    () => new Set(winningLines.flatMap((win) => win.line)),
    [winningLines]
  );

  const spin = useCallback(() => {
    if (isSpinning || betAmount <= 0) return;

    recordBet(betAmount, 'TIGER_FORTUNE');
    setIsSpinning(true);
    setWinningLines([]);
    setLastMultiplier(0);
    setShowVolatilityAlert(false);
    setResultMessage('Os simbolos estao girando...');

    const spinPreview = setInterval(() => {
      setGrid(createLossGrid());
    }, 120);

    setTimeout(() => {
      clearInterval(spinPreview);

      const { grid: nextGrid, isNearMiss } = createMarketTigerResult();
      const nextWinningLines = evaluateGrid(nextGrid);
      const totalMultiplier = nextWinningLines.reduce((sum, win) => sum + win.multiplier, 0);

      setGrid(nextGrid);
      setWinningLines(nextWinningLines);
      setLastMultiplier(totalMultiplier);
      setIsSpinning(false);

      if (totalMultiplier > 0) {
        recordWin(betAmount * totalMultiplier, 'TIGER_FORTUNE');
        setLossStreak(0);
        setNearMissCount(0);
        setResultMessage(`Ganhou ${totalMultiplier}x em ${nextWinningLines.length} linha(s).`);
        return;
      }

      setLossStreak((current) => {
        const nextLossStreak = current + 1;
        if (nextLossStreak >= 3) setShowVolatilityAlert(true);
        return nextLossStreak;
      });

      if (isNearMiss) {
        setNearMissCount((current) => current + 1);
        setShowVolatilityAlert(true);
        setResultMessage('Quase formou linha. Esse e exatamente o ponto educativo.');
        if (profile?.id) {
          recordTrigger('NEAR_MISS', 'TIGER_FORTUNE', 'Viu uma linha quase completa no Tiger Fortune', profile.id);
        }
      } else {
        setResultMessage('Sem linha premiada nesta rodada.');
      }
    }, 1500);
  }, [betAmount, isSpinning, recordBet, recordWin, profile, recordTrigger]);

  const closeVolatilityAlert = useCallback(() => setShowVolatilityAlert(false), []);

  return {
    grid,
    betAmount,
    setBetAmount,
    isSpinning,
    winningLines,
    highlightedIndexes,
    lastMultiplier,
    resultMessage,
    tigerCount,
    lossStreak,
    nearMissCount,
    showVolatilityAlert,
    spin,
    closeVolatilityAlert,
  };
};
