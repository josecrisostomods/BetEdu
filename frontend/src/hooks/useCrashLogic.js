import { useState, useRef, useCallback, useEffect } from 'react';
import useWalletStore from '../store/useWalletStore';
import useAuthStore from '../store/useAuthStore';
import useTriggerStore from '../store/useTriggerStore';
import { crashPoint, probability } from '../utils/rng';

const PLAYER_NAMES = [
  'Ana_Rio', 'BrunoSP', 'Lima77', 'CarolBet', 'Nando10', 'RafaCash',
  'GuiFoguete', 'MilaX', 'PedroK', 'Luiz_21', 'TatiWin', 'Joao99',
  'BiaFortuna', 'KaduRJ', 'VitorPlay', 'DudaLive', 'Renan_Pro', 'LeoBet',
];

const PLAYER_COLORS = [
  '#a855f7', '#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#06b6d4',
  '#ec4899', '#84cc16', '#f97316', '#6366f1',
];

const BET_VALUES = [5, 10, 15, 20, 25, 50, 75, 100, 150, 200, 300, 500];

const pick = (items) => items[Math.floor(Math.random() * items.length)];

const formatClock = (timestamp = Date.now()) => new Date(timestamp).toLocaleTimeString('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

const createId = () => globalThis.crypto?.randomUUID?.()
  || `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const initialsFromName = (name) => name
  .replace(/[^a-zA-Z0-9]/g, '')
  .slice(0, 2)
  .toUpperCase();

const randomCashoutTarget = () => {
  const roll = Math.random();
  if (roll < 0.55) return Number((1.15 + Math.random() * 1.1).toFixed(2));
  if (roll < 0.87) return Number((2.25 + Math.random() * 2.2).toFixed(2));
  return Number((4.5 + Math.random() * 6).toFixed(2));
};

const createFakePlayer = (index = 0, entryMultiplier = 1, joinedOffsetMs = 0) => {
  const name = pick(PLAYER_NAMES);
  const joinedAt = Date.now() - joinedOffsetMs;
  const bet = pick(BET_VALUES);

  return {
    id: createId(),
    name,
    initials: initialsFromName(name),
    color: PLAYER_COLORS[index % PLAYER_COLORS.length],
    bet,
    joinedAt,
    joinedAtLabel: formatClock(joinedAt),
    entryMultiplier: Number(entryMultiplier).toFixed(2),
    targetCashout: randomCashoutTarget(),
    cashoutMultiplier: null,
    winAmount: 0,
    status: 'live',
  };
};

const createRoundPlayers = () => Array.from(
  { length: 8 + Math.floor(Math.random() * 4) },
  (_, index) => createFakePlayer(index, 1, Math.floor(Math.random() * 18000))
);

export const useCrashLogic = () => {
  const [multiplier, setMultiplier] = useState(1.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasCrashed, setHasCrashed] = useState(false);
  const [betAmount, setBetAmount] = useState(10);
  const [showTriggerIntervention, setShowTriggerIntervention] = useState(false);
  const [fakePlayers, setFakePlayers] = useState(() => createRoundPlayers());

  const { recordBet, recordWin } = useWalletStore();
  const { profile } = useAuthStore();
  const recordTrigger = useTriggerStore(s => s.recordTrigger);

  const intervalRef = useRef(null);
  const multiplierRef = useRef(1.0);
  const targetRef = useRef(0);
  const playingRef = useRef(false);

  const clearGameInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => () => clearGameInterval(), [clearGameInterval]);

  const updateFakePlayerCashouts = useCallback((currentMult) => {
    setFakePlayers(prev => prev.map((player) => {
      if (player.status !== 'live' || currentMult < player.targetCashout) return player;

      return {
        ...player,
        status: 'cashed_out',
        cashoutMultiplier: currentMult.toFixed(2),
        winAmount: (player.bet * currentMult).toFixed(2),
      };
    }));
  }, []);

  const maybeAddLivePlayer = useCallback((currentMult) => {
    if (currentMult > 1.45 || !probability(0.18)) return;

    setFakePlayers(prev => {
      if (prev.length >= 12) return prev;
      return [
        createFakePlayer(prev.length, currentMult),
        ...prev,
      ];
    });
  }, []);

  const startGame = useCallback(() => {
    if (playingRef.current || showTriggerIntervention) return;

    const { balance } = useWalletStore.getState();
    if (betAmount <= 0 || betAmount > balance) return;

    // Padrao de mercado para jogos crash populares: RTP perto de 97%.
    const target = crashPoint(0.03, 25.0);

    recordBet(betAmount, 'CRASH');

    multiplierRef.current = 1.0;
    targetRef.current = target;
    playingRef.current = true;

    setMultiplier(1.0);
    setIsPlaying(true);
    setHasCrashed(false);
    setShowTriggerIntervention(false);
    setFakePlayers(createRoundPlayers());

    clearGameInterval();

    intervalRef.current = setInterval(() => {
      const step = Number((0.03 + multiplierRef.current * 0.007).toFixed(3));
      const next = Number((multiplierRef.current + step).toFixed(2));
      multiplierRef.current = next;

      if (next >= targetRef.current) {
        clearGameInterval();
        playingRef.current = false;
        setMultiplier(targetRef.current);
        setIsPlaying(false);
        setHasCrashed(true);

        setFakePlayers(currentFakePlayers => {
          const hadCashout = currentFakePlayers.some(p => p.status === 'cashed_out');
          const settledPlayers = currentFakePlayers.map(player => (
            player.status === 'live' ? { ...player, status: 'crashed' } : player
          ));

          if (targetRef.current > 1.2 && hadCashout && profile?.id) {
            setTimeout(() => {
              setShowTriggerIntervention(true);
            }, 1200);
            recordTrigger('FOMO', 'CRASH', 'Viu apostadores ficticios sacando antes do crash e recebeu alerta de prova social', profile.id);
          }

          return settledPlayers;
        });
        return;
      }

      setMultiplier(next);
      updateFakePlayerCashouts(next);
      maybeAddLivePlayer(next);
    }, 100);
  }, [
    betAmount,
    recordBet,
    clearGameInterval,
    updateFakePlayerCashouts,
    maybeAddLivePlayer,
    profile,
    recordTrigger,
  ]);

  const cashOut = useCallback(() => {
    if (!playingRef.current) return;
    clearGameInterval();
    playingRef.current = false;
    const winTotal = Number((betAmount * multiplierRef.current).toFixed(2));
    recordWin(winTotal, 'CRASH');
    setIsPlaying(false);
  }, [betAmount, recordWin, clearGameInterval]);

  const closeIntervention = useCallback(() => setShowTriggerIntervention(false), []);

  return {
    multiplier, isPlaying, hasCrashed, betAmount, setBetAmount,
    showTriggerIntervention, fakePlayers, startGame, cashOut, closeIntervention,
  };
};
