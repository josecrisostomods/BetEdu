import { useState, useRef, useCallback, useEffect } from 'react';
import useWalletStore from '../store/useWalletStore';
import { crashPoint, probability } from '../utils/rng';

export const useCrashLogic = () => {
  const [multiplier, setMultiplier] = useState(1.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasCrashed, setHasCrashed] = useState(false);
  const [betAmount, setBetAmount] = useState(10);
  const [showTriggerIntervention, setShowTriggerIntervention] = useState(false);
  const [fakePlayers, setFakePlayers] = useState([
    { name: 'João99',  bet: 50,   cashedOut: false, winAmount: 0 },
    { name: 'Maria_x', bet: 200,  cashedOut: false, winAmount: 0 },
    { name: 'PedroK',  bet: 1000, cashedOut: false, winAmount: 0 },
  ]);

  const { recordBet, recordWin } = useWalletStore();

  const intervalRef   = useRef(null);
  const multiplierRef = useRef(1.0);
  const targetRef     = useRef(0);
  const playingRef    = useRef(false);

  const clearGameInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => () => clearGameInterval(), [clearGameInterval]);

  const simulateFakePlayerCashout = useCallback((currentMult) => {
    setFakePlayers(prev => {
      const activeIdx = prev.findIndex(p => !p.cashedOut);
      if (activeIdx === -1) return prev;
      const next = [...prev];
      next[activeIdx] = {
        ...next[activeIdx],
        cashedOut: true,
        winAmount: (next[activeIdx].bet * currentMult).toFixed(2),
      };
      return next;
    });
  }, []);

  const startGame = useCallback(() => {
    if (playingRef.current) return;

    // MELHORIA: Usa distribuição exponencial com house edge de 15% (RTP de 85%).
    // 15% é o LIMITE MÁXIMO de vantagem da casa permitido pela lei brasileira 
    // (Portaria SPA/MF nº 1.207/2024) para jogos online.
    // Reduzido para 4% para que visualmente o foguete decole mais vezes durante os testes.
    const target = crashPoint(0.04, 25.0);

    recordBet(betAmount, 'CRASH');

    multiplierRef.current = 1.0;
    targetRef.current = target;
    playingRef.current = true;

    setMultiplier(1.0);
    setIsPlaying(true);
    setHasCrashed(false);
    setShowTriggerIntervention(false);
    setFakePlayers(prev => prev.map(p => ({ ...p, cashedOut: false, winAmount: 0 })));

    clearGameInterval();

    intervalRef.current = setInterval(() => {
      // Velocidade de subida cresce levemente com o multiplier (exponencial visual)
      const step = parseFloat((0.03 + multiplierRef.current * 0.007).toFixed(3));
      const next = parseFloat((multiplierRef.current + step).toFixed(2));
      multiplierRef.current = next;

      // Fake players saem com probabilidade crescente conforme o mult sobe
      // (simula o Efeito Manada com mais realismo)
      if (next > 1.5 && probability(0.03 * Math.log(next))) {
        simulateFakePlayerCashout(next);
      }

      if (next >= targetRef.current) {
        clearGameInterval();
        playingRef.current = false;
        setMultiplier(targetRef.current);
        setIsPlaying(false);
        setHasCrashed(true);
        
        // GATILHO DE FOMO: Só aparece se a pessoa viu alguém sacar dinheiro!
        setFakePlayers(currentFakePlayers => {
          if (targetRef.current > 1.2 && currentFakePlayers.some(p => p.cashedOut)) {
            setShowTriggerIntervention(true);
          }
          return currentFakePlayers;
        });
      } else {
        setMultiplier(next);
      }
    }, 100);
  }, [betAmount, recordBet, clearGameInterval, simulateFakePlayerCashout]);

  const cashOut = useCallback(() => {
    if (!playingRef.current) return;
    clearGameInterval();
    playingRef.current = false;
    const winTotal = parseFloat((betAmount * multiplierRef.current).toFixed(2));
    recordWin(winTotal, 'CRASH');
    setIsPlaying(false);
  }, [betAmount, recordWin, clearGameInterval]);

  const closeIntervention = useCallback(() => setShowTriggerIntervention(false), []);

  return {
    multiplier, isPlaying, hasCrashed, betAmount, setBetAmount,
    showTriggerIntervention, fakePlayers, startGame, cashOut, closeIntervention,
  };
};
