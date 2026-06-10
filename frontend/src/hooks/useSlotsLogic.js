import { useCallback, useState } from 'react';
import useWalletStore from '../store/useWalletStore';
import useAuthStore from '../store/useAuthStore';
import useTriggerStore from '../store/useTriggerStore';

const SYMBOLS = ['🍒', '🍋', '🔔', '💎', '7️⃣'];

const PAYTABLE = {
  '7️⃣': 50,
  '💎': 20,
  '🔔': 10,
  '🍒': 5,
  '🍋': 3,
};

// Expected RTP: 0.001*50 + 0.004*20 + 0.012*10 + 0.055*5 + 0.145*3 = 96%.
const WIN_DISTRIBUTION = [
  { symbol: '7️⃣', probability: 0.001 },
  { symbol: '💎', probability: 0.004 },
  { symbol: '🔔', probability: 0.012 },
  { symbol: '🍒', probability: 0.055 },
  { symbol: '🍋', probability: 0.145 },
];

const randomSymbol = () => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];

const createLossReels = () => {
  let reels = [randomSymbol(), randomSymbol(), randomSymbol()];
  while (reels[0] === reels[1] && reels[1] === reels[2]) {
    reels = [randomSymbol(), randomSymbol(), randomSymbol()];
  }
  return reels;
};

const createMarketSlotResult = () => {
  let cursor = Math.random();

  for (const item of WIN_DISTRIBUTION) {
    cursor -= item.probability;
    if (cursor <= 0) {
      return { reels: [item.symbol, item.symbol, item.symbol], isWin: true, isNearMiss: false };
    }
  }

  if (Math.random() < 0.25) {
    const main = randomSymbol();
    const reels = [main, main, main];
    const differentPos = Math.floor(Math.random() * 3);
    let different = randomSymbol();
    while (different === main) different = randomSymbol();
    reels[differentPos] = different;
    return { reels, isWin: false, isNearMiss: true };
  }

  return { reels: createLossReels(), isWin: false, isNearMiss: false };
};

export const useSlotsLogic = () => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [reels, setReels] = useState(['🍒', '🍒', '🍒']);
  const [betAmount, setBetAmount] = useState(5);
  const [lastWinMultiplier, setLastWinMultiplier] = useState(null);
  const [showTriggerIntervention, setShowTriggerIntervention] = useState(false);

  const { recordBet, recordWin } = useWalletStore();
  const { profile } = useAuthStore();
  const recordTrigger = useTriggerStore(s => s.recordTrigger);

  const spin = useCallback(() => {
    if (betAmount <= 0 || isSpinning || showTriggerIntervention) return;

    const { balance } = useWalletStore.getState();
    if (betAmount > balance) return;

    recordBet(betAmount, 'SLOTS');
    setIsSpinning(true);
    setShowTriggerIntervention(false);
    setLastWinMultiplier(null);

    setTimeout(() => {
      const { reels: finalReels, isNearMiss, isWin } = createMarketSlotResult();

      setReels(finalReels);
      setIsSpinning(false);

      if (isWin) {
        const mult = PAYTABLE[finalReels[0]] ?? 10;
        setLastWinMultiplier(mult);
        recordWin(betAmount * mult, 'SLOTS');
      } else if (isNearMiss) {
        setTimeout(() => {
          setShowTriggerIntervention(true);
        }, 800);
        if (profile?.id) {
          recordTrigger('NEAR_MISS', 'SLOTS', 'Recebeu um quase-ganho com dois simbolos alinhados e uma perda completa', profile.id);
        }
      }
    }, 1600);
  }, [betAmount, isSpinning, recordBet, recordWin, profile, recordTrigger]);

  const closeIntervention = useCallback(() => setShowTriggerIntervention(false), []);

  return {
    isSpinning, reels, betAmount, setBetAmount,
    lastWinMultiplier, showTriggerIntervention, spin, closeIntervention,
  };
};
