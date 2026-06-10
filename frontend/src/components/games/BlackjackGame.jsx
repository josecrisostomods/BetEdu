import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBlackjackLogic } from '../../hooks/useBlackjackLogic';
import GameTutorial from '../GameTutorial';

// Map numeric values to display labels
const CARD_DISPLAY = {
  2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7',
  8: '8', 9: '9', 10: '10', 11: 'A'
};

const SUITS = ['♠', '♥', '♦', '♣'];

// Generate a pseudo-random suit from card value and index
const getSuit = (value, idx) => SUITS[(value + idx) % 4];
const isRedSuit = (suit) => suit === '♥' || suit === '♦';

const CardComponent = ({ value, index, hidden = false }) => {
  const displayValue = CARD_DISPLAY[value] || value;
  const suit = getSuit(value, index);
  const red = isRedSuit(suit);

  if (hidden) {
    return (
      <motion.div
        className="bj-card bj-card-back"
        initial={{ opacity: 0, rotateY: 180 }}
        animate={{ opacity: 1, rotateY: 0 }}
        transition={{ duration: 0.4, delay: index * 0.1 }}
      >
        ?
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`bj-card bj-card-front ${red ? 'bj-card-red' : 'bj-card-black'}`}
      initial={{ opacity: 0, y: -40, rotateY: 90 }}
      animate={{ opacity: 1, y: 0, rotateY: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <span className="bj-card-value">{displayValue}</span>
      <span className="bj-card-suit-small">{suit}</span>
      <div className="bj-card-center-suit">{suit}</div>
      <span className="bj-card-value-br">{displayValue}</span>
      <span className="bj-card-suit-br">{suit}</span>
    </motion.div>
  );
};

const BlackjackGame = () => {
  const {
    isPlaying,
    playerHand,
    dealerHand,
    betAmount,
    setBetAmount,
    gameMessage,
    showTriggerIntervention,
    showHotHandIntervention,
    calculateScore,
    startGame,
    hit,
    stand,
    closeIntervention
  } = useBlackjackLogic();

  return (
    <div className="blackjack-game">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ margin: 0, color: 'var(--neon-green)' }}>Blackjack</h2>
        <GameTutorial gameId="blackjack" />
      </div>
      {/* Table */}
      <div className="blackjack-table">
        <div className="blackjack-table-pattern" />

        {/* Dealer Area */}
        <div className="blackjack-area">
          <div className="blackjack-area-label">Dealer</div>
          {dealerHand.length > 0 && (
            <div className="blackjack-score-badge">
              {isPlaying ? '?' : calculateScore(dealerHand)}
            </div>
          )}
          <div className="blackjack-cards">
            {dealerHand.map((card, idx) => (
              <CardComponent
                key={idx}
                value={card}
                index={idx}
                hidden={isPlaying && idx === 1}
              />
            ))}
          </div>
        </div>

        <div className="blackjack-divider" />

        {/* Player Area */}
        <div className="blackjack-area">
          <div className="blackjack-area-label">Sua Mão</div>
          {playerHand.length > 0 && (
            <div className="blackjack-score-badge">
              {calculateScore(playerHand)}
            </div>
          )}
          <div className="blackjack-cards">
            {playerHand.map((card, idx) => (
              <CardComponent
                key={idx}
                value={card}
                index={idx}
              />
            ))}
          </div>
        </div>

        {/* Game Message */}
        <AnimatePresence>
          {gameMessage && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              style={{ textAlign: 'center', marginTop: 16 }}
            >
              <div className="blackjack-message">{gameMessage}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="blackjack-controls">
        {!isPlaying ? (
          <>
            <div className="bet-section">
              <div className="game-label">Sua Aposta</div>
              <div className="bet-input-group">
                <span className="bet-input-prefix">R$</span>
                <input
                  type="number"
                  className="bet-input"
                  value={betAmount}
                  onChange={e => setBetAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="Ex: 10"
                />
              </div>
            </div>
            <div className="blackjack-actions">
              <button className="game-btn game-btn-primary" onClick={startGame}>
                🃏 Apostar e Jogar
              </button>
            </div>
          </>
        ) : (
          <div className="blackjack-actions" style={{ width: '100%' }}>
            <button className="game-btn game-btn-primary" onClick={hit}>
              Pedir Carta (Hit)
            </button>
            <button className="game-btn game-btn-danger" onClick={stand}>
              Manter (Stand)
            </button>
          </div>
        )}
      </div>

      {/* Educational Alerts */}
      <AnimatePresence>
        {showTriggerIntervention && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="edu-alert" role="alertdialog" aria-modal="true">
              <div className="edu-alert-title danger">
                💡 Alerta Psicológico: Estratégia de Martingale (Aversão à Perda)
              </div>
              <div className="edu-alert-body">
                Notei que você <strong>dobrou (ou aumentou) a aposta</strong> logo após uma derrota. O instinto humano odeia perder e tenta recuperar o prejuízo imediatamente. A "Estratégia de Martingale" (dobrar a aposta) parece infalível na teoria, mas na prática leva rapidamente à <strong>falência da banca</strong> devido aos limites de mesa e ao crescimento exponencial. Em apenas 6 derrotas seguidas começando com R$10, você precisaria apostar R$640 para recuperar míseros R$10.
              </div>
              <button className="edu-alert-btn danger" onClick={closeIntervention}>
                Entendi o Risco
              </button>
            </div>
          </motion.div>
        )}

        {showHotHandIntervention && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="edu-alert" role="alertdialog" aria-modal="true">
              <div className="edu-alert-title warning">
                🔥 Alerta Psicológico: Falácia da Mão Quente
              </div>
              <div className="edu-alert-body">
                Você ganhou as últimas rodadas e decidiu aumentar sua aposta. Isso é conhecido como a <strong>Falácia da Mão Quente</strong>: a crença de que uma maré de sorte vai continuar. Lembre-se, cada rodada é um evento estatisticamente independente. Suas chances de ganhar a próxima rodada não aumentaram só porque você ganhou as anteriores.
              </div>
              <button className="edu-alert-btn warning" onClick={closeIntervention}>
                Compreendi o Viés
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default React.memo(BlackjackGame);
