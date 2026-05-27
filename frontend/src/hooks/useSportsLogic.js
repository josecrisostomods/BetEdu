import { useState, useCallback } from 'react';
import useWalletStore from '../store/useWalletStore';
import { toast } from 'react-hot-toast';

export const useSportsLogic = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [matchResult, setMatchResult] = useState(null);
  const [betSlip, setBetSlip] = useState(null);
  const [betAmount, setBetAmount] = useState(10);
  const [showOverroundAlert, setShowOverroundAlert] = useState(false);

  const recordBet = useWalletStore(state => state.recordBet);
  const recordWin = useWalletStore(state => state.recordWin);

  const matchData = {
    teamA: 'Flamengo',
    teamB: 'Palmeiras',
    markets: {
      matchOdds: {
        title: 'Resultado Final (1x2)',
        options: [
          { id: '1', label: 'Flamengo', odds: 2.10, realProb: 0.45 },
          { id: 'X', label: 'Empate',   odds: 3.40, realProb: 0.28 },
          { id: '2', label: 'Palmeiras',odds: 3.10, realProb: 0.30 }
        ]
      },
      overUnder: {
        title: 'Gols (Mais/Menos 2.5)',
        options: [
          { id: 'OVER',  label: 'Mais de 2.5',  odds: 1.85, realProb: 0.52 },
          { id: 'UNDER', label: 'Menos de 2.5', odds: 1.95, realProb: 0.53 }
        ]
      },
      btts: {
        title: 'Ambos Marcam (BTTS)',
        options: [
          { id: 'YES', label: 'Sim', odds: 1.75, realProb: 0.55 },
          { id: 'NO',  label: 'Não', odds: 2.05, realProb: 0.50 }
        ]
      }
    }
  };

  const addToBetSlip = (marketKey, option) => {
    setBetSlip({
      market: matchData.markets[marketKey].title,
      selection: option.label,
      odds: option.odds,
      realProb: option.realProb
    });
    if (!showOverroundAlert) setShowOverroundAlert(true);
  };

  const placeBet = useCallback(() => {
    if (!betSlip || betAmount <= 0) return;
    
    recordBet(betAmount, 'SPORTS');
    setIsProcessing(true);
    setMatchResult(null);

    setTimeout(() => {
      const isWin = Math.random() < betSlip.realProb;
      
      setIsProcessing(false);
      setMatchResult({ won: isWin, details: isWin ? 'Sua seleção foi vencedora!' : 'Sua seleção perdeu.' });

      if (isWin) {
        recordWin(betAmount * betSlip.odds, 'SPORTS');
      } else {
        toast.error('Aposta perdida. A margem da casa (juice) levou vantagem.');
      }
    }, 2000);
  }, [betAmount, betSlip, recordBet, recordWin]);

  const closeAlert = () => setShowOverroundAlert(false);
  const clearBetSlip = () => setBetSlip(null);

  return {
    matchData,
    betSlip,
    betAmount,
    setBetAmount,
    isProcessing,
    matchResult,
    showOverroundAlert,
    addToBetSlip,
    placeBet,
    closeAlert,
    clearBetSlip
  };
};
