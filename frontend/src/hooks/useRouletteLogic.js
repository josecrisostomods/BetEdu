import { useState, useCallback } from 'react';
import useWalletStore from '../store/useWalletStore';
import { rouletteResult } from '../utils/rng';

export const useRouletteLogic = () => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [resultNumber, setResultNumber] = useState(null);
  const [resultColor, setResultColor] = useState(null);
  const [betAmount, setBetAmount] = useState(10);
  const [selectedColor, setSelectedColor] = useState('RED');
  const [consecutiveLosses, setConsecutiveLosses] = useState(0);
  const [showTriggerIntervention, setShowTriggerIntervention] = useState(false);

  const { recordBet, recordWin } = useWalletStore();

  const spin = useCallback(() => {
    if (betAmount <= 0 || isSpinning) return;

    recordBet(betAmount, 'ROULETTE');
    setIsSpinning(true);
    setResultNumber(null);
    setResultColor(null);
    setShowTriggerIntervention(false);

    setTimeout(() => {
      // MELHORIA: usa rouletteResult() do módulo rng.js
      // uniformInt(0, 36) → verdadeiramente uniforme, usa Set para lookup O(1)
      const { number, color } = rouletteResult();

      setResultNumber(number);
      setResultColor(color);
      setIsSpinning(false);

      if (color === selectedColor) {
        // Roleta europeia: paga 1:1 em apostas de cor (retorna 2x a aposta)
        recordWin(betAmount * 2, 'ROULETTE');
        setConsecutiveLosses(0);
      } else {
        const newLosses = consecutiveLosses + 1;
        setConsecutiveLosses(newLosses);

        // Gatilho Falácia do Jogador: dispara após 3 perdas consecutivas
        if (newLosses >= 3) {
          setShowTriggerIntervention(true);
          setConsecutiveLosses(0);
        }
      }
    }, 2500);
  }, [betAmount, isSpinning, selectedColor, consecutiveLosses, recordBet, recordWin]);

  const closeIntervention = useCallback(() => setShowTriggerIntervention(false), []);

  return {
    isSpinning, resultNumber, resultColor, betAmount, setBetAmount,
    selectedColor, setSelectedColor, showTriggerIntervention, spin, closeIntervention,
  };
};
