import { useEffect, useState } from 'react';
import useWalletStore from '../store/useWalletStore';
import useAuthStore from '../store/useAuthStore';
import useTriggerStore from '../store/useTriggerStore';

export const useGlobalBiases = () => {
  const { balance, balanceHistory, stats } = useWalletStore();
  const { profile } = useAuthStore();
  const recordTrigger = useTriggerStore(s => s.recordTrigger);

  const [globalIntervention, setGlobalIntervention] = useState(null);
  const [hasTriggeredSunkCost, setHasTriggeredSunkCost] = useState(false);
  const [hasTriggeredLossChasing, setHasTriggeredLossChasing] = useState(false);
  const [hasTriggeredOptimism, setHasTriggeredOptimism] = useState(false);

  useEffect(() => {
    if (!profile) return;

    const initialBalance = Number(profile.initial_balance || 1000);
    const currentBalance = Number(balance);
    const totalPlays = Object.values(stats || {}).reduce(
      (sum, game) => sum + Number(game.totalPlays || 0),
      0
    );

    if (!hasTriggeredSunkCost && currentBalance < initialBalance * 0.5) {
      setHasTriggeredSunkCost(true);
      setGlobalIntervention({
        title: 'Falacia do Custo Irrecuperavel (Sunk Cost)',
        description: 'Voce ja perdeu mais de 50% do saldo inicial. O vies aqui e continuar porque "ja foi longe demais", mas o valor perdido nao muda a probabilidade da proxima rodada.',
        counter: 'Pare e decida como se a proxima aposta fosse a primeira: ela ainda vale o risco?',
      });
      recordTrigger('SUNK_COST', 'GLOBAL', 'Usuario perdeu mais de 50% do saldo e continuou jogando', profile.id);
    }

    if (!hasTriggeredLossChasing && balanceHistory.length >= 4) {
      const last4 = balanceHistory.slice(-4);
      const isChasing = last4.every((item, index) => (
        index === 0 || last4[index - 1].saldo > item.saldo
      ));

      if (isChasing) {
        setHasTriggeredLossChasing(true);
        setGlobalIntervention({
          title: 'Perseguicao de Prejuizo (Loss Chasing)',
          description: 'Voce teve varias quedas consecutivas no saldo e continuou apostando. Esse padrao e comum quando a meta deixa de ser avaliar a rodada e passa a ser apagar a perda anterior.',
          counter: 'Defina um limite fixo de perda. Apostas maiores nao reduzem a margem da casa.',
        });
        recordTrigger('LOSS_CHASING', 'GLOBAL', 'Sequencia de multiplas perdas consecutivas no saldo global', profile.id);
      }
    }

    if (!hasTriggeredOptimism && totalPlays >= 3 && currentBalance > initialBalance * 1.15) {
      setHasTriggeredOptimism(true);
      setGlobalIntervention({
        title: 'Otimismo Excessivo',
        description: 'Seu saldo subiu no curto prazo. Isso pode criar a sensacao de que voce "pegou o jeito", mesmo quando o resultado pode ser apenas variancia.',
        counter: 'Compare ganho com volume apostado e RTP. Uma sequencia boa nao prova vantagem sobre o jogo.',
      });
      recordTrigger('OPTIMISM_BIAS', 'GLOBAL', 'Saldo subiu rapidamente e pode induzir confianca excessiva', profile.id);
    }
  }, [
    balance,
    balanceHistory,
    stats,
    profile,
    hasTriggeredSunkCost,
    hasTriggeredLossChasing,
    hasTriggeredOptimism,
    recordTrigger,
  ]);

  const closeIntervention = () => setGlobalIntervention(null);

  return { globalIntervention, closeIntervention };
};
