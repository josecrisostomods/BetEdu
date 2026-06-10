import { useState, useCallback, useRef } from 'react';
import useWalletStore from '../store/useWalletStore';
import useAuthStore from '../store/useAuthStore';
import useTriggerStore from '../store/useTriggerStore';
import { rouletteResult } from '../utils/rng';

export const useRouletteLogic = () => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [resultNumber, setResultNumber] = useState(null);
  const [resultColor, setResultColor] = useState(null);
  const [spinHistory, setSpinHistory] = useState([]);
  
  const [betAmount, setBetAmountState] = useState(10);
  const [selectedBet, setSelectedBetState] = useState('RED'); // Pode ser 'RED', 'BLACK', '1-12', 0-36, etc.
  
  const [consecutiveLosses, setConsecutiveLosses] = useState(0);
  const [showTriggerIntervention, setShowTriggerIntervention] = useState(false);
  const [showIllusionControlIntervention, setShowIllusionControlIntervention] = useState(false);

  const { recordBet, recordWin } = useWalletStore();
  const { profile } = useAuthStore();
  const recordTrigger = useTriggerStore(s => s.recordTrigger);

  const changesCountRef = useRef(0);

  const setBetAmount = useCallback((amount) => {
    setBetAmountState(amount);
    changesCountRef.current += 1;
  }, []);

  const setSelectedBet = useCallback((bet) => {
    setSelectedBetState(bet);
    changesCountRef.current += 1;
  }, []);

  const spin = useCallback(() => {
    if (betAmount <= 0 || isSpinning || showTriggerIntervention || showIllusionControlIntervention) return;

    if (changesCountRef.current >= 6) {
      setShowIllusionControlIntervention(true);
      if (profile?.id) {
        recordTrigger('ILLUSION_OF_CONTROL', 'ROULETTE', 'Mudou a aposta muitas vezes antes de girar', profile.id);
      }
      changesCountRef.current = 0;
      return;
    }

    changesCountRef.current = 0;

    const { balance } = useWalletStore.getState();
    if (betAmount > balance) return;

    recordBet(betAmount, 'ROULETTE');
    setIsSpinning(true);
    setResultNumber(null);
    setResultColor(null);
    setShowTriggerIntervention(false);
    setShowIllusionControlIntervention(false);

    setTimeout(() => {
      const { number, color } = rouletteResult();

      setResultNumber(number);
      setResultColor(color);
      setSpinHistory(prev => [{ number, color }, ...prev].slice(0, 10));
      setIsSpinning(false);

      let isWin = false;
      let payoutMultiplier = 0;

      if (typeof selectedBet === 'number') {
        isWin = (number === selectedBet);
        payoutMultiplier = 36;
      } else if (selectedBet === 'RED' || selectedBet === 'BLACK') {
        isWin = (color === selectedBet);
        payoutMultiplier = 2;
      } else if (selectedBet === '1-12') {
        isWin = (number >= 1 && number <= 12);
        payoutMultiplier = 3;
      } else if (selectedBet === '13-24') {
        isWin = (number >= 13 && number <= 24);
        payoutMultiplier = 3;
      } else if (selectedBet === '25-36') {
        isWin = (number >= 25 && number <= 36);
        payoutMultiplier = 3;
      } else if (selectedBet === '1-18') {
        isWin = (number >= 1 && number <= 18);
        payoutMultiplier = 2;
      } else if (selectedBet === '19-36') {
        isWin = (number >= 19 && number <= 36);
        payoutMultiplier = 2;
      }

      if (isWin) {
        recordWin(betAmount * payoutMultiplier, 'ROULETTE');
        setConsecutiveLosses(0);
      } else {
        const newLosses = consecutiveLosses + 1;
        setConsecutiveLosses(newLosses);

        if (newLosses >= 4) {
          setTimeout(() => setShowTriggerIntervention(true), 1000);
          setConsecutiveLosses(0);
          if (profile?.id) {
            recordTrigger('GAMBLERS_FALLACY', 'ROULETTE', 'Acumulou 4 perdas seguidas apostando na roleta', profile.id);
          }
        }
      }
    }, 2500);
  }, [betAmount, isSpinning, selectedBet, consecutiveLosses, recordBet, recordWin, profile, recordTrigger]);

  const closeIntervention = useCallback(() => {
    setShowTriggerIntervention(false);
    setShowIllusionControlIntervention(false);
  }, []);

  return {
    isSpinning, resultNumber, resultColor, betAmount, setBetAmount,
    selectedBet, setSelectedBet, spinHistory, showTriggerIntervention,
    showIllusionControlIntervention, spin, closeIntervention,
  };
};
