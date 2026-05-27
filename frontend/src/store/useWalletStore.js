import { create } from 'zustand';

const generateId = () => Math.random().toString(36).substr(2, 9);

// Estrutura inicial de stats por jogo
const initialStats = {
  CRASH:     { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 },
  ROULETTE:  { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 },
  SLOTS:     { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 },
  SPORTS:    { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 },
  BLACKJACK: { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 },
};

const useWalletStore = create((set) => ({
  balance: 1000.0,
  lastChange: 0,
  
  // Histórico separado SOMENTE para o gráfico de saldo (sem INJECTION)
  balanceHistory: [
    { label: 'Início', saldo: 1000.0 }
  ],
  
  // Stats isoladas por jogo (FIX #3)
  stats: { ...initialStats },

  // ───────────────────────────────────────────────────────────────
  // Registra uma APOSTA (deduz do saldo + atualiza stats do jogo)
  // ───────────────────────────────────────────────────────────────
  recordBet: (amount, gameKey) => set((state) => {
    const newBalance = state.balance - amount;
    const gameStats = state.stats[gameKey] ?? { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 };

    return {
      balance: newBalance,
      lastChange: -amount,
      balanceHistory: [
        ...state.balanceHistory,
        { label: `#${state.balanceHistory.length}`, saldo: newBalance, game: gameKey }
      ],
      stats: {
        ...state.stats,
        [gameKey]: {
          ...gameStats,
          totalPlays:   gameStats.totalPlays + 1,
          totalWagered: gameStats.totalWagered + amount,
          pnl:          gameStats.pnl - amount, // débito imediato
        }
      }
    };
  }),

  // ───────────────────────────────────────────────────────────────
  // Registra um RETORNO/GANHO (incrementa saldo + stats do jogo)
  // ───────────────────────────────────────────────────────────────
  recordWin: (amount, gameKey) => set((state) => {
    const newBalance = state.balance + amount;
    const gameStats = state.stats[gameKey] ?? { totalPlays: 0, totalWagered: 0, totalReturned: 0, pnl: 0 };

    return {
      balance: newBalance,
      lastChange: amount,
      balanceHistory: [
        ...state.balanceHistory,
        { label: `#${state.balanceHistory.length}`, saldo: newBalance, game: gameKey }
      ],
      stats: {
        ...state.stats,
        [gameKey]: {
          ...gameStats,
          totalReturned: gameStats.totalReturned + amount,
          pnl:           gameStats.pnl + amount, // crédito no P&L do jogo
        }
      }
    };
  }),

  // ───────────────────────────────────────────────────────────────
  // GOD MODE: altera APENAS o saldo disponível.
  // NÃO toca em stats, NÃO entra no balanceHistory do gráfico (FIX #2)
  // ───────────────────────────────────────────────────────────────
  setExactBalance: (newAmount) => set({
    balance: newAmount,
    lastChange: 0, // sem pulse neon
    // stats e balanceHistory INTOCADOS
  }),

  // Reset completo para o professor reiniciar a oficina
  resetWallet: () => set({
    balance: 1000.0,
    lastChange: 0,
    balanceHistory: [{ label: 'Início', saldo: 1000.0 }],
    stats: { ...initialStats },
  }),
}));

export default useWalletStore;
