import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSlotsLogic } from '../hooks/useSlotsLogic';

const SlotsGame = () => {
  const {
    isSpinning,
    reels,
    betAmount,
    setBetAmount,
    showTriggerIntervention,
    spin,
    closeIntervention
  } = useSlotsLogic();

  return (
    <div className="game-container text-center">
      <div className="game-screen bg-dark text-white p-3 p-md-5 rounded-3 mb-4">
        <div className="d-flex justify-content-center gap-3">
          {reels.map((symbol, idx) => (
            <motion.div 
              key={idx}
              className="bg-light text-dark rounded-3 d-flex align-items-center justify-content-center border border-4 border-warning shadow slot-reel"
            >
              <motion.div
                animate={isSpinning ? { y: [0, -100, 100, 0] } : { y: 0 }}
                transition={isSpinning ? { repeat: Infinity, duration: 0.2 + (idx * 0.1) } : {}}
              >
                {symbol}
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="row justify-content-center">
        <div className="col-12 col-md-4 mb-3">
          <label className="form-label fw-bold">Valor da Aposta</label>
          <div className="input-group">
            <span className="input-group-text bg-dark text-white border-secondary">R$</span>
            <input 
              type="number" 
              className="form-control form-control-dark fw-bold fs-5" 
              value={betAmount} 
              onChange={e => setBetAmount(e.target.value === '' ? '' : Number(e.target.value))} 
              placeholder="Ex: 10"
              disabled={isSpinning}
            />
          </div>
        </div>
        <div className="col-12 col-md-8 d-flex align-items-end mb-3">
          <button className="btn btn-primary-custom w-100 fw-bold py-2 fs-5 text-uppercase" onClick={spin} disabled={isSpinning}>
            {isSpinning ? 'GIRANDO...' : 'JOGAR (SPIN)'}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showTriggerIntervention && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="educational-alert alert alert-info shadow-lg" role="alertdialog" aria-modal="true">
              <h4>💡 Alerta Psicológico: Quase-Ganho (Near-Miss)</h4>
              <p>
                Reparou que os dois primeiros símbolos foram iguais e o terceiro parou bem pertinho de formar o trio? 
                Isso não foi azar, foi <strong>programado</strong>. Esse efeito de Quase-Ganho libera uma descarga de dopamina no seu cérebro idêntica à de uma vitória real, fazendo você sentir que está "quase lá" e incentivando uma nova aposta, mesmo você tendo perdido dinheiro.
              </p>
              <button className="btn btn-info mt-2 text-white fw-bold" onClick={closeIntervention}>Estou ciente da manipulação</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default React.memo(SlotsGame);
