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

  const MATCHES = [
    {
      id: 'futebol-1',
      sport: 'Futebol',
      teamA: 'Flamengo',
      teamB: 'Palmeiras',
      biasNotes: [
        { title: 'Recência', text: 'Forma recente e últimos placares chamam atenção, mas são amostras pequenas.' },
        { title: 'Confirmação', text: 'Narrativas de time favorito fazem o usuário buscar só dados que apoiam o palpite.' }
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
        }
      }
    },
    {
      id: 'basquete-1',
      sport: 'Basquete',
      teamA: 'Lakers',
      teamB: 'Warriors',
      biasNotes: [
        { title: 'Ancoragem', text: 'Estrelas em quadra ancoram as expectativas de pontuação, ignorando a defesa rival.' }
      ],
      markets: {
        matchOdds: {
          title: 'Vencedor da Partida (Moneyline)',
          options: [
            { id: '1', label: 'Lakers',   odds: 1.85, realProb: 0.51 },
            { id: '2', label: 'Warriors', odds: 2.05, realProb: 0.49 }
          ]
        },
        overUnder: {
          title: 'Pontos Totais (O/U 225.5)',
          options: [
            { id: 'OVER',  label: 'Mais',  odds: 1.90, realProb: 0.50 },
            { id: 'UNDER', label: 'Menos', odds: 1.90, realProb: 0.50 }
          ]
        }
      }
    },
    {
      id: 'esports-1',
      sport: 'e-Sports (LoL)',
      teamA: 'LOUD',
      teamB: 'paiN Gaming',
      biasNotes: [
        { title: 'Efeito Manada', text: 'Tendência a apostar no time mais popular ignorando as estatísticas do meta atual.' }
      ],
      markets: {
        matchOdds: {
          title: 'Vencedor da MD3',
          options: [
            { id: '1', label: 'LOUD', odds: 1.55, realProb: 0.61 },
            { id: '2', label: 'paiN', odds: 2.65, realProb: 0.39 }
          ]
        }
      }
    }
  ];

  const [selectedMatchId, setSelectedMatchId] = useState(MATCHES[0].id);
  const activeMatch = MATCHES.find(m => m.id === selectedMatchId);

  const addToBetSlip = (marketKey, option) => {
    setBetSlip({
      matchId: activeMatch.id,
      market: activeMatch.markets[marketKey].title,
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

    const { balance } = useWalletStore.getState();
    if (betAmount > balance) return;
    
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
    MATCHES,
    selectedMatchId,
    setSelectedMatchId,
    activeMatch,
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
