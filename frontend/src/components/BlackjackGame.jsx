import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBlackjackLogic } from '../hooks/useBlackjackLogic';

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
    <div className="game-container text-center">
      <div className="game-screen bg-success text-white p-4 rounded-3 mb-4">
        
        <div className="mb-4">
          <h5 className="text-warning">Mão do Dealer {isPlaying ? '(Oculto)' : `- ${calculateScore(dealerHand)}`}</h5>
          <div className="d-flex justify-content-center gap-2">
            {dealerHand.map((card, idx) => (
              <motion.div 
                key={idx} 
                initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white text-dark fw-bold rounded shadow-sm d-flex align-items-center justify-content-center blackjack-card"
              >
                {isPlaying && idx === 1 ? '?' : card}
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <h5 className="text-info">Sua Mão - {calculateScore(playerHand)}</h5>
          <div className="d-flex justify-content-center gap-2">
            {playerHand.map((card, idx) => (
              <motion.div 
                key={idx} 
                initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white text-dark fw-bold rounded shadow-sm d-flex align-items-center justify-content-center border border-info border-3 blackjack-card"
              >
                {card}
              </motion.div>
            ))}
          </div>
        </div>

        {gameMessage && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="alert alert-light fw-bold mx-auto w-75 text-dark">
            {gameMessage}
          </motion.div>
        )}

      </div>

      <div className="row justify-content-center">
        {!isPlaying ? (
          <>
            <div className="col-8 col-md-4 mb-3">
              <label className="form-label fw-bold">Sua Aposta</label>
              <div className="input-group">
                <span className="input-group-text bg-dark text-white border-secondary">R$</span>
                <input 
                  type="number" 
                  className="form-control form-control-dark fw-bold fs-5 text-center" 
                  value={betAmount} 
                  onChange={e => setBetAmount(e.target.value === '' ? '' : Number(e.target.value))} 
                  placeholder="Ex: 10"
                />
              </div>
            </div>
            <div className="col-12">
              <button className="btn btn-primary-custom w-100 fw-bold py-2 fs-5 text-uppercase mt-2" onClick={startGame}>
                APOSTAR E JOGAR
              </button>
            </div>
          </>
        ) : (
          <div className="col-12 d-flex justify-content-center gap-3">
            <button className="btn btn-primary-custom btn-lg fw-bold px-4" onClick={hit}>
              PEDIR CARTA (HIT)
            </button>
            <button className="btn btn-danger btn-lg fw-bold px-4" onClick={stand}>
              MANTER (STAND)
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showTriggerIntervention && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="educational-alert alert alert-danger shadow-lg" role="alertdialog" aria-modal="true">
              <h4>💡 Alerta Psicológico: Estratégia de Martingale (Aversão à Perda)</h4>
              <p>
                Notei que você <strong>dobrou (ou aumentou) a aposta</strong> logo após uma derrota. O instinto humano odeia perder e tenta recuperar o prejuízo imediatamente. A "Estratégia de Martingale" (dobrar a aposta) parece infalível na teoria, mas na prática leva rapidamente à <strong>falência da banca</strong> devido aos limites de mesa e ao crescimento exponencial. Em apenas 6 derrotas seguidas começando com R$10, você precisaria apostar R$640 para recuperar míseros R$10.
              </p>
              <button className="btn btn-danger mt-2 fw-bold w-100" onClick={closeIntervention}>Entendi o Risco</button>
            </div>
          </motion.div>
        )}

        {showHotHandIntervention && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="educational-alert alert alert-warning shadow-lg" role="alertdialog" aria-modal="true">
              <h4 className="text-warning fw-bold">🔥 Alerta Psicológico: Falácia da Mão Quente</h4>
              <p>
                Você ganhou as últimas rodadas e decidiu aumentar sua aposta. Isso é conhecido como a <strong>Falácia da Mão Quente</strong>: a crença de que uma maré de sorte vai continuar. Lembre-se, cada rodada é um evento estatisticamente independente. Suas chances de ganhar a próxima rodada não aumentaram só porque você ganhou as anteriores.
              </p>
              <button className="btn btn-warning mt-2 fw-bold text-dark w-100" onClick={closeIntervention}>Compreendi o Viés</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default React.memo(BlackjackGame);
