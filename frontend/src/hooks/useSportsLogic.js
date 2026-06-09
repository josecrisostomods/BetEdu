import { useState, useCallback } from 'react';
import useWalletStore from '../store/useWalletStore';
import useAuthStore from '../store/useAuthStore';
import useTriggerStore from '../store/useTriggerStore';
import { toast } from 'react-hot-toast';

export const useSportsLogic = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [matchResult, setMatchResult] = useState(null);
  const [betSlip, setBetSlip] = useState(null);
  const [betAmount, setBetAmount] = useState(10);
  const [showOverroundAlert, setShowOverroundAlert] = useState(false);

  const recordBet = useWalletStore(state => state.recordBet);
  const recordWin = useWalletStore(state => state.recordWin);
  const { profile } = useAuthStore();
  const recordTrigger = useTriggerStore(s => s.recordTrigger);

  const matchData = {
    teamA: 'Flamengo',
    teamB: 'Palmeiras',
    biasNotes: [
      {
        title: 'Recencia',
        text: 'Forma recente e ultimos placares chamam atencao, mas sao amostras pequenas.',
      },
      {
        title: 'Confirmacao',
        text: 'Narrativas de time favorito podem fazer o usuario buscar so dados que apoiam o palpite.',
      },
      {
        title: 'Ancoragem',
        text: 'Retorno potencial alto pode esconder que a probabilidade implicita e menor.',
      },
    ],
    markets: {
      matchOdds: {
        title: 'Resultado Final (1x2)',
        options: [
          { id: '1', label: 'Flamengo', odds: 2.12, realProb: 0.45 },
          { id: 'X', label: 'Empate',   odds: 3.40, realProb: 0.28 },
          { id: '2', label: 'Palmeiras',odds: 3.53, realProb: 0.27 }
        ]
      },
      overUnder: {
        title: 'Gols (Mais/Menos 2.5)',
        options: [
          { id: 'OVER',  label: 'Mais de 2.5',  odds: 1.83, realProb: 0.52 },
          { id: 'UNDER', label: 'Menos de 2.5', odds: 1.98, realProb: 0.48 }
        ]
      },
      btts: {
        title: 'Ambos Marcam (BTTS)',
        options: [
          { id: 'YES', label: 'Sim', odds: 1.73, realProb: 0.55 },
          { id: 'NO',  label: 'Não', odds: 2.12, realProb: 0.45 }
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
    if (!showOverroundAlert) {
      setShowOverroundAlert(true);
      if (profile?.id) {
        recordTrigger('OVERROUND_BLINDNESS', 'SPORTS', 'Selecionou uma odd antes de reconhecer o overround do mercado', profile.id);
      }
    }
    if (marketKey === 'matchOdds' && profile?.id) {
      recordTrigger('RECENCY_BIAS', 'SPORTS', 'Selecionou resultado final; forma recente e narrativa podem pesar mais que a probabilidade base', profile.id);
    }
    if (option.odds <= 2.15 && profile?.id) {
      recordTrigger('CONFIRMATION_BIAS', 'SPORTS', 'Selecionou uma opcao de baixa odd que pode reforcar narrativa de favorito', profile.id);
    }
    if (option.odds >= 3 && profile?.id) {
      recordTrigger('ODDS_ANCHORING', 'SPORTS', 'Selecionou uma odd alta; o retorno potencial pode ancorar a atencao', profile.id);
    }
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
