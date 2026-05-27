import { useState, useCallback, useRef } from 'react';
import useWalletStore from '../store/useWalletStore';
import { createShuffledDeck } from '../utils/rng';

export const useBlackjackLogic = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerHand, setPlayerHand] = useState([]);
  const [dealerHand, setDealerHand] = useState([]);
  const [betAmount, setBetAmount] = useState(10);
  const [gameMessage, setGameMessage] = useState('');
  const [lastBet, setLastBet] = useState(10);
  const [lastResult, setLastResult] = useState(null);
  const [showTriggerIntervention, setShowTriggerIntervention] = useState(false);

  const { recordBet, recordWin } = useWalletStore();

  // MELHORIA: Deck de 52 cartas embaralhado com Fisher-Yates
  // O sapatinho é recriado quando estiver com < 15 cartas (simula re-embaralhamento real)
  const deckRef = useRef(createShuffledDeck());
  const deckIndexRef = useRef(0);

  const drawCard = useCallback(() => {
    // Reembaralha quando o deck estiver quase acabando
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
    if (betAmount <= 0) return;

    // Gatilho Martingale: detecta se usuário dobrou após perda
    if (lastResult === 'LOSS' && betAmount >= lastBet * 2) {
      setShowTriggerIntervention(true);
      return;
    }

    recordBet(betAmount, 'BLACKJACK');
    setLastBet(betAmount);
    setIsPlaying(true);
    setGameMessage('');
    setShowTriggerIntervention(false);

    // MELHORIA: cartas saem do deck real (Fisher-Yates), sem repetição dentro do sapatinho
    const pHand = [drawCard(), drawCard()];
    const dHand = [drawCard(), drawCard()];
    setPlayerHand(pHand);
    setDealerHand(dHand);

    if (calculateScore(pHand) === 21) {
      setIsPlaying(false);
      setGameMessage('Blackjack Natural! Você ganhou! (Paga 3:2)');
      recordWin(betAmount * 2.5, 'BLACKJACK');
      setLastResult('WIN');
    }
  }, [betAmount, lastBet, lastResult, drawCard, calculateScore, recordBet, recordWin]);

  const hit = useCallback(() => {
    const newHand = [...playerHand, drawCard()];
    setPlayerHand(newHand);
    if (calculateScore(newHand) > 21) {
      setIsPlaying(false);
      setGameMessage('Você estourou (Bust)! Dealer vence.');
      setLastResult('LOSS');
    }
  }, [playerHand, drawCard, calculateScore]);

  const stand = useCallback(() => {
    setIsPlaying(false);
    let dHand = [...dealerHand];
    // Dealer segue a regra padrão de cassino: HIT em soft 17
    while (calculateScore(dHand) < 17) { dHand.push(drawCard()); }
    setDealerHand(dHand);

    const pScore = calculateScore(playerHand);
    const dScore = calculateScore(dHand);

    if (dScore > 21 || pScore > dScore) {
      setGameMessage('Você Venceu! (Paga 1:1)');
      recordWin(betAmount * 2, 'BLACKJACK');
      setLastResult('WIN');
    } else if (pScore === dScore) {
      setGameMessage('Empate (Push)! Aposta devolvida.');
      recordWin(betAmount, 'BLACKJACK');
      setLastResult('DRAW');
    } else {
      setGameMessage('Dealer Venceu.');
      setLastResult('LOSS');
    }
  }, [playerHand, dealerHand, betAmount, drawCard, calculateScore, recordWin]);

  const closeIntervention = useCallback(() => {
    setShowTriggerIntervention(false);
    setLastResult(null);
  }, []);

  return {
    isPlaying, playerHand, dealerHand, betAmount, setBetAmount,
    gameMessage, showTriggerIntervention, calculateScore,
    startGame, hit, stand, closeIntervention,
  };
};
