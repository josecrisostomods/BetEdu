import { useState, useCallback } from 'react';
import useWalletStore from '../store/useWalletStore';
import { slotsResult } from '../utils/rng';

const SYMBOLS = ['🍒', '🍋', '🔔', '💎', '7️⃣'];

// Tabela de pagamentos (multiplicadores sobre a aposta)
const PAYTABLE = {
  '7️⃣': 50,   // jackpot
  '💎': 20,
  '🔔': 10,
  '🍒': 5,
  '🍋': 3,
};

export const useSlotsLogic = () => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [reels, setReels] = useState(['🍒', '🍒', '🍒']);
  const [betAmount, setBetAmount] = useState(5);
  const [lastWinMultiplier, setLastWinMultiplier] = useState(null);
  const [showTriggerIntervention, setShowTriggerIntervention] = useState(false);

  const { recordBet, recordWin } = useWalletStore();

  const spin = useCallback(() => {
    if (betAmount <= 0 || isSpinning) return;

    recordBet(betAmount, 'SLOTS');
    setIsSpinning(true);
    setShowTriggerIntervention(false);
    setLastWinMultiplier(null);

    setTimeout(() => {
      // MELHORIA: usa slotsResult() do rng.js
      // Near-Miss rate varia entre 20%-45% a cada spin (imprevisível)
      // O rolo "diferente" pode aparecer em qualquer posição (0, 1 ou 2)
      const { reels: finalReels, isNearMiss, isWin } = slotsResult(SYMBOLS);

      setReels(finalReels);
      setIsSpinning(false);

      if (isWin) {
        // MELHORIA: pagamento baseado na tabela de prêmios (símbolo importa)
        const mult = PAYTABLE[finalReels[0]] ?? 10;
        setLastWinMultiplier(mult);
        recordWin(betAmount * mult, 'SLOTS');
      } else if (isNearMiss) {
        setShowTriggerIntervention(true);
      }
    }, 2000);
  }, [betAmount, isSpinning, recordBet, recordWin]);

  const closeIntervention = useCallback(() => setShowTriggerIntervention(false), []);

  return {
    isSpinning, reels, betAmount, setBetAmount,
    lastWinMultiplier, showTriggerIntervention, spin, closeIntervention,
  };
};
