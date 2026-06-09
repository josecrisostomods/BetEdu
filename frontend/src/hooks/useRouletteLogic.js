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
  const [selectedColor, setSelectedColorState] = useState('RED');
  
  const [consecutiveLosses, setConsecutiveLosses] = useState(0);
  const [showTriggerIntervention, setShowTriggerIntervention] = useState(false);
  const [showIllusionControlIntervention, setShowIllusionControlIntervention] = useState(false);

  const { recordBet, recordWin } = useWalletStore();
  const { profile } = useAuthStore();
  const recordTrigger = useTriggerStore(s => s.recordTrigger);

  // Tracker for Illusion of Control
  const changesCountRef = useRef(0);

  // Setters customizados para rastrear mudanças antes de girar
  const setBetAmount = useCallback((amount) => {
    setBetAmountState(amount);
    changesCountRef.current += 1;
  }, []);

  const setSelectedColor = useCallback((color) => {
    setSelectedColorState(color);
    changesCountRef.current += 1;
  }, []);

  const spin = useCallback(() => {
    if (betAmount <= 0 || isSpinning) return;

    // Gatilho: Ilusão de Controle (se o usuário ficou trocando muitas vezes)
    if (changesCountRef.current >= 4) {
      setShowIllusionControlIntervention(true);
      if (profile?.id) {
        recordTrigger('ILLUSION_OF_CONTROL', 'ROULETTE', 'Mudou a aposta ou cor mais de 3 vezes antes de girar a roleta', profile.id);
      }
      changesCountRef.current = 0; // Reset
      return; // Interrompe o giro para mostrar o alerta primeiro
    }

    changesCountRef.current = 0; // Reset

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

      if (color === selectedColor) {
        recordWin(betAmount * 2, 'ROULETTE');
        setConsecutiveLosses(0);
      } else {
        const newLosses = consecutiveLosses + 1;
        setConsecutiveLosses(newLosses);

        if (newLosses >= 3) {
          setShowTriggerIntervention(true);
          setConsecutiveLosses(0);
          if (profile?.id) {
            recordTrigger('GAMBLERS_FALLACY', 'ROULETTE', 'Acumulou 3 perdas seguidas apostando em cores', profile.id);
          }
        }
      }
    }, 2500);
  }, [betAmount, isSpinning, selectedColor, consecutiveLosses, recordBet, recordWin, profile, recordTrigger]);

  const closeIntervention = useCallback(() => {
    setShowTriggerIntervention(false);
    setShowIllusionControlIntervention(false);
  }, []);

  return {
    isSpinning, resultNumber, resultColor, betAmount, setBetAmount,
    selectedColor, setSelectedColor, spinHistory, showTriggerIntervention,
    showIllusionControlIntervention, spin, closeIntervention,
  };
};
