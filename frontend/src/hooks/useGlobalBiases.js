import { useEffect, useState } from 'react';
import useWalletStore from '../store/useWalletStore';
import useAuthStore from '../store/useAuthStore';
import useTriggerStore from '../store/useTriggerStore';

export const useGlobalBiases = () => {
  const { balance, balanceHistory } = useWalletStore();
  const { profile } = useAuthStore();
  const recordTrigger = useTriggerStore(s => s.recordTrigger);

  const [globalIntervention, setGlobalIntervention] = useState(null);
  const [hasTriggeredSunkCost, setHasTriggeredSunkCost] = useState(false);
  const [hasTriggeredLossChasing, setHasTriggeredLossChasing] = useState(false);

  useEffect(() => {
    if (!profile) return;

    const initialBalance = Number(profile.initial_balance || 1000);
    const currentBalance = Number(balance);

    // 1. Sunk Cost Fallacy: Perdeu > 50% do saldo inicial
    if (!hasTriggeredSunkCost && currentBalance < initialBalance * 0.5) {
      setHasTriggeredSunkCost(true);
      setGlobalIntervention({
        title: '💸 Falácia do Custo Irrecuperável (Sunk Cost)',
        description: 'Você já perdeu mais de 50% do seu saldo inicial. Muitos jogadores continuam apostando na esperança de "recuperar" o que já foi perdido, ignorando que o dinheiro já se foi. Continuar jogando não devolve o dinheiro; apenas expõe você a mais risco estatístico.',
      });
      recordTrigger('SUNK_COST', 'GLOBAL', 'Usuário perdeu mais de 50% do saldo e continuou jogando', profile.id);
    }

    // 2. Loss Chasing: 3+ jogadas em menos de 30s com saldo caindo
    if (!hasTriggeredLossChasing && balanceHistory.length >= 4) {
      // Pega as últimas 3 mudanças (últimos 3 jogos)
      const last3 = balanceHistory.slice(-3);
      // Se todos os 3 últimos reduziram o saldo (perdas)
      const isLosingStreak = last3[0].saldo > last3[1].saldo && last3[1].saldo > last3[2].saldo;
      
      // Na verdade, a frequência não está salva no balanceHistory com timestamp.
      // Vamos assumir que se houve uma sequência rápida de atualizações no store, 
      // ou simplesmente uma sequência de 3 perdas seguidas na sessão global.
      // Uma aproximação para Loss Chasing: 4 perdas consecutivas no saldo global
      const last4 = balanceHistory.slice(-4);
      const isChasing = last4.every((h, i) => i === 0 || last4[i-1].saldo > h.saldo);

      if (isChasing) {
        setHasTriggeredLossChasing(true);
        setGlobalIntervention({
          title: '⏩ Perseguição de Prejuízo (Loss Chasing)',
          description: 'Você teve várias perdas consecutivas recentemente e continua apostando. Isso é conhecido como "Loss Chasing" (perseguir o prejuízo). Tentar recuperar rapidamente o que foi perdido geralmente leva a apostas mais arriscadas e perdas ainda maiores.',
        });
        recordTrigger('LOSS_CHASING', 'GLOBAL', 'Sequência de múltiplas perdas consecutivas no saldo global', profile.id);
      }
    }
  }, [balance, balanceHistory, profile, hasTriggeredSunkCost, hasTriggeredLossChasing, recordTrigger]);

  const closeIntervention = () => setGlobalIntervention(null);

  return { globalIntervention, closeIntervention };
};
