import { useState, useCallback, useRef } from 'react';
import useWalletStore from '../store/useWalletStore';
import useAuthStore from '../store/useAuthStore';
import useTriggerStore from '../store/useTriggerStore';
import { createShuffledDeck } from '../utils/rng';

export const useBlackjackLogic = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerHand, setPlayerHand] = useState([]);
  const [dealerHand, setDealerHand] = useState([]);
  const [betAmount, setBetAmount] = useState(10);
  const [gameMessage, setGameMessage] = useState('');
  
  const [lastBet, setLastBet] = useState(10);
  const [lastResult, setLastResult] = useState(null);
  const [consecutiveWins, setConsecutiveWins] = useState(0);
  
  const [showTriggerIntervention, setShowTriggerIntervention] = useState(false);
  const [showHotHandIntervention, setShowHotHandIntervention] = useState(false);

  const { recordBet, recordWin } = useWalletStore();
  const { profile } = useAuthStore();
  const recordTrigger = useTriggerStore(s => s.recordTrigger);

  const deckRef = useRef(createShuffledDeck());
  const deckIndexRef = useRef(0);

  const drawCard = useCallback(() => {
    if (deckIndexRef.current >= deckRef.current.length - 15) {
      deckRef.current = createShuffledDeck();
      deckIndexRef.current = 0;
    }
    return deckRef.current[deckIndexRef.current++];
  }, []);

  const calculateScore = useCallback((hand) => {
    let score = hand.reduce((a, b) => a + b, 0);
    let aces = hand.filter(c => c === 11).length;
    while (score > 21 && aces > 0) { score -= 10; aces--; }
    return score;
  }, []);

  const startGame = useCallback(() => {
    if (betAmount <= 0 || showTriggerIntervention || showHotHandIntervention) return;

    const { balance } = useWalletStore.getState();
    if (betAmount > balance) return;

    // Gatilho Martingale: detecta se usuário dobrou após perda
    if (lastResult === 'LOSS' && betAmount >= lastBet * 2) {
      setShowTriggerIntervention(true);
      if (profile?.id) {
        recordTrigger('MARTINGALE', 'BLACKJACK', 'Dobrou a aposta após uma perda', profile.id);
      }
      return;
    }

    // Gatilho Hot Hand Fallacy: 2+ vitórias seguidas + aumento de aposta
    if (consecutiveWins >= 2 && betAmount > lastBet) {
      setShowHotHandIntervention(true);
      if (profile?.id) {
        recordTrigger('HOT_HAND', 'BLACKJACK', 'Aumentou a aposta após múltiplas vitórias seguidas', profile.id);
      }
      return;
    }

    recordBet(betAmount, 'BLACKJACK');
    setLastBet(betAmount);
    setIsPlaying(true);
    setGameMessage('');
    setShowTriggerIntervention(false);
    setShowHotHandIntervention(false);

    const pHand = [drawCard(), drawCard()];
    const dHand = [drawCard(), drawCard()];
    setPlayerHand(pHand);
    setDealerHand(dHand);

    if (calculateScore(pHand) === 21) {
      setIsPlaying(false);
      setGameMessage('Blackjack Natural! Você ganhou! (Paga 3:2)');
      recordWin(betAmount * 2.5, 'BLACKJACK');
      setLastResult('WIN');
      setConsecutiveWins(w => w + 1);
    }
  }, [betAmount, lastBet, lastResult, consecutiveWins, drawCard, calculateScore, recordBet, recordWin, profile, recordTrigger]);

  const hit = useCallback(() => {
    const newHand = [...playerHand, drawCard()];
    setPlayerHand(newHand);
    if (calculateScore(newHand) > 21) {
      setIsPlaying(false);
      setGameMessage('Você estourou (Bust)! Dealer vence.');
      setLastResult('LOSS');
      setConsecutiveWins(0);
    }
  }, [playerHand, drawCard, calculateScore]);

  const stand = useCallback(() => {
    setIsPlaying(false);
    let dHand = [...dealerHand];
    while (calculateScore(dHand) < 17) { dHand.push(drawCard()); }
    setDealerHand(dHand);

    const pScore = calculateScore(playerHand);
    const dScore = calculateScore(dHand);

    if (dScore > 21 || pScore > dScore) {
      setGameMessage('Você Venceu! (Paga 1:1)');
      recordWin(betAmount * 2, 'BLACKJACK');
      setLastResult('WIN');
      setConsecutiveWins(w => w + 1);
    } else if (pScore === dScore) {
      setGameMessage('Empate (Push)! Aposta devolvida.');
      recordWin(betAmount, 'BLACKJACK');
      setLastResult('DRAW');
      setConsecutiveWins(0); // Reinicia a sequência de vitórias
    } else {
      setGameMessage('Dealer Venceu.');
      setLastResult('LOSS');
      setConsecutiveWins(0);
    }
  }, [playerHand, dealerHand, betAmount, drawCard, calculateScore, recordWin]);

  const closeIntervention = useCallback(() => {
    setShowTriggerIntervention(false);
    setShowHotHandIntervention(false);
    setLastResult(null); // Evita loop no botão de jogar
  }, []);

  return {
    isPlaying, playerHand, dealerHand, betAmount, setBetAmount,
    gameMessage, showTriggerIntervention, showHotHandIntervention, calculateScore,
    startGame, hit, stand, closeIntervention,
  };
};
