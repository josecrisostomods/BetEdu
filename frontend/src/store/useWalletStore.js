import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const initialStats = {
  CRASH:     { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 },
  ROULETTE:  { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 },
  SLOTS:     { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 },
  TIGER_FORTUNE: { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 },
  SPORTS:    { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 },
  BLACKJACK: { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 },
};

const useWalletStore = create((set, get) => ({
  balance: 1000.0,
  lastChange: 0,
  balanceHistory: [{ label: 'Início', saldo: 1000.0 }],
  stats: { ...initialStats },
  userId: null,

  // ─── Carrega dados do Supabase ao fazer login ───
  loadUserData: async (userId) => {
    if (!userId) return;

    // Busca saldo atual
    const { data: profile } = await supabase
      .from('profiles')
      .select('balance, initial_balance')
      .eq('id', userId)
      .single();

    // Busca histórico de saldo
    const { data: historyData } = await supabase
      .from('balance_history')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
      .limit(500);

    // Busca apostas para computar stats
    const { data: betsData } = await supabase
      .from('bets_history')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    // Computa stats por jogo a partir do histórico
    const computedStats = { ...initialStats };
    (betsData || []).forEach(bet => {
      const key = bet.game_type;
      if (!computedStats[key]) {
        computedStats[key] = { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 };
      }
      computedStats[key].totalPlays += 1;
      if (bet.result === 'WIN' || bet.result === 'DRAW') {
        computedStats[key].totalWagered += Number(bet.bet_amount);
        computedStats[key].totalReturned += Number(bet.bet_amount) + Number(bet.pnl);
        computedStats[key].pnl += Number(bet.pnl);
      } else {
        computedStats[key].totalWagered += Number(bet.bet_amount);
        computedStats[key].pnl += Number(bet.pnl);
      }
    });

    // Monta balanceHistory para o gráfico
    const balanceHistory = [
      { label: 'Início', saldo: Number(profile?.initial_balance || 1000) },
      ...(historyData || []).slice(1).map((h, idx) => ({
        label: `#${idx + 1}`,
        saldo: Number(h.balance),
        game: h.game_type,
      })),
    ];

    set({
      balance: Number(profile?.balance || 1000),
      balanceHistory,
      stats: computedStats,
      userId,
      lastChange: 0,
    });
  },

  // ─── Registra uma APOSTA ───
  recordBet: (amount, gameKey) => {
    const { balance, userId } = get();
    const numAmount = Number(amount);
    const newBalance = balance - numAmount;

    // Atualiza saldo no Supabase
    if (userId) {
      supabase.from('profiles').update({ balance: newBalance }).eq('id', userId).then(({ error }) => { if(error) console.error(error); });
      supabase.from('bets_history').insert({
        user_id: userId,
        game_type: gameKey,
        bet_amount: numAmount,
        result: 'LOSS',
        multiplier: 1.0,
        pnl: -numAmount,
        balance_after: newBalance,
      }).then(({ error }) => { if(error) console.error(error); });
      supabase.from('balance_history').insert({
        user_id: userId,
        balance: newBalance,
        game_type: gameKey,
      }).then(({ error }) => { if(error) console.error(error); });
    }

    set((state) => {
      const gameStats = state.stats[gameKey] ?? { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 };
      return {
        balance: newBalance,
        lastChange: -numAmount,
        balanceHistory: [
          ...state.balanceHistory,
          { label: `#${state.balanceHistory.length}`, saldo: newBalance, game: gameKey },
        ],
        stats: {
          ...state.stats,
          [gameKey]: {
            ...gameStats,
            totalPlays: gameStats.totalPlays + 1,
            totalWagered: gameStats.totalWagered + numAmount,
            pnl: gameStats.pnl - numAmount,
          },
        },
      };
    });
  },

  // ─── Registra um RETORNO/GANHO ───
  recordWin: (amount, gameKey) => {
    const { balance, userId } = get();
    const numAmount = Number(amount);
    const newBalance = balance + numAmount;

    if (userId) {
      supabase.from('profiles').update({ balance: newBalance }).eq('id', userId).then(({ error }) => { if(error) console.error(error); });
      // Atualiza a última aposta deste jogo para WIN
      supabase
        .from('bets_history')
        .select('id, bet_amount')
        .eq('user_id', userId)
        .eq('game_type', gameKey)
        .order('created_at', { ascending: false })
        .limit(1)
        .then(({ data, error }) => {
          if (error) {
            console.error(error);
            return;
          }
          if (data?.[0]) {
            const betAmount = Number(data[0].bet_amount);
            const pnl = numAmount - betAmount;
            supabase.from('bets_history').update({
              result: 'WIN',
              multiplier: parseFloat((numAmount / betAmount).toFixed(2)),
              pnl: pnl,
              balance_after: newBalance,
            }).eq('id', data[0].id).then(({ error: updateError }) => { if(updateError) console.error(updateError); });
          }
        });
      supabase.from('balance_history').insert({
        user_id: userId,
        balance: newBalance,
        game_type: gameKey,
      }).then(({ error }) => { if(error) console.error(error); });
    }

    set((state) => {
      const gameStats = state.stats[gameKey] ?? { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 };
      return {
        balance: newBalance,
        lastChange: numAmount,
        balanceHistory: [
          ...state.balanceHistory,
          { label: `#${state.balanceHistory.length}`, saldo: newBalance, game: gameKey },
        ],
        stats: {
          ...state.stats,
          [gameKey]: {
            ...gameStats,
            totalReturned: gameStats.totalReturned + numAmount,
            pnl: gameStats.pnl + numAmount,
          },
        },
      };
    });
  },

  // ─── GOD MODE: altera saldo ───
  setExactBalance: async (newAmount) => {
    const { userId, balanceHistory } = get();
    const numAmount = Number(newAmount) || 0;
    
    if (userId) {
      const { error } = await supabase.from('profiles').update({ balance: numAmount }).eq('id', userId);
      if (error) {
        console.error("Erro ao salvar saldo no Supabase:", error);
        import('react-hot-toast').then(({ toast }) => {
          toast.error('Erro ao salvar no banco. Verifique as permissões (RLS).');
        });
        return false; // Não atualiza localmente se falhar no banco
      }
      await supabase.from('balance_history').insert({
        user_id: userId,
        balance: numAmount,
        game_type: 'MANUAL_EDIT',
      });
    }
    
    set((state) => ({
      balance: numAmount,
      lastChange: 0,
      balanceHistory: [
        ...(state.balanceHistory || []),
        { label: `#${(state.balanceHistory || []).length}`, saldo: numAmount, game: 'MANUAL_EDIT' },
      ],
    }));
    return true;
  },

  // ─── Admin: altera saldo de QUALQUER usuário ───
  adminSetBalance: async (targetUserId, newAmount) => {
    const numAmount = Number(newAmount) || 0;
    await supabase.from('profiles').update({ balance: numAmount }).eq('id', targetUserId);
    await supabase.from('balance_history').insert({
      user_id: targetUserId,
      balance: numAmount,
      game_type: 'ADMIN_EDIT',
    });
  },

  // ─── Admin: reseta TUDO de um usuário ───
  adminResetUser: async (targetUserId) => {
    await supabase.from('profiles').update({ balance: 1000.0 }).eq('id', targetUserId);
    await supabase.from('bets_history').delete().eq('user_id', targetUserId);
    await supabase.from('triggers_log').delete().eq('user_id', targetUserId);
    await supabase.from('balance_history').delete().eq('user_id', targetUserId);
    await supabase.from('balance_history').insert({
      user_id: targetUserId,
      balance: 1000.0,
      game_type: 'RESET',
    });
  },

  // ─── Reset local ───
  resetWallet: () =>
    set({
      balance: 1000.0,
      lastChange: 0,
      balanceHistory: [{ label: 'Início', saldo: 1000.0 }],
      stats: { ...initialStats },
      userId: null,
    }),
}));

export default useWalletStore;
