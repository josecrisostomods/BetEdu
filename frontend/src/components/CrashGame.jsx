import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCrashLogic } from '../hooks/useCrashLogic';
import './CrashGame.css';

const CrashGame = () => {
  const {
    multiplier,
    isPlaying,
    hasCrashed,
    betAmount,
    setBetAmount,
    showTriggerIntervention,
    fakePlayers,
    startGame,
    cashOut,
    closeIntervention
  } = useCrashLogic();

  return (
    <div className="crash-container">
      <div className="game-screen" aria-live="polite" translate="no">
        <motion.h1
          className={`multiplier notranslate ${hasCrashed ? 'text-danger' : 'text-success'}`}
          animate={{ scale: isPlaying ? [1, 1.1, 1] : 1 }}
          transition={{ repeat: isPlaying ? Infinity : 0, duration: 0.5 }}
        >
          {multiplier.toFixed(2)}x
        </motion.h1>
        {hasCrashed && (
          <motion.h2
            className="crash-text"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            CRASHED!
          </motion.h2>
        )}
      </div>

      <div className="controls mt-4">
        <label htmlFor="betAmountInput" className="visually-hidden">Valor da Aposta</label>
        <div className="input-group mb-3">
          <span className="input-group-text bg-dark text-white border-secondary">R$</span>
          <input
            id="betAmountInput"
            type="number"
            value={betAmount}
            onChange={e => setBetAmount(e.target.value === '' ? '' : Number(e.target.value))}
            disabled={isPlaying}
            className="form-control form-control-dark fs-5 py-2 text-center"
            placeholder="Ex: 10"
            aria-label="Valor da Aposta"
          />
        </div>
        {!isPlaying ? (
          <button className="btn btn-primary-custom w-100 fw-bold py-3 fs-5 text-uppercase" onClick={startGame} aria-label="Iniciar Jogo">
            Apostar
          </button>
        ) : (
          <button className="btn btn-primary-custom w-100 py-3 fw-bold fs-5 text-uppercase" onClick={cashOut} aria-label="Sacar Dinheiro">
            Sacar agora
          </button>
        )}
      </div>

      <div className="herd-behavior-panel mt-4">
        <h4>Apostas Ao Vivo (Fictício)</h4>
        <ul aria-label="Lista de Jogadores Fictícios">
          {fakePlayers.map((p, idx) => (
            <li key={idx} className={p.cashedOut ? 'text-success fw-bold' : 'text-muted'}>
              {p.name}: Apostou R${p.bet}
              {p.cashedOut && ` -> Sacou R$${p.winAmount}`}
            </li>
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {showTriggerIntervention && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="educational-alert alert alert-warning shadow-lg"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="fomo-title"
              aria-describedby="fomo-desc"
            >
              <h4 id="fomo-title">💡 Alerta Psicológico: FOMO & Efeito Manada</h4>
              <p id="fomo-desc" className="mb-2">
                Você viu outros "jogadores" sacando altos valores e sentiu que deveria esperar mais para lucrar também?
                Isso é o <strong>FOMO (Fear of Missing Out)</strong>. O medo de "ficar para trás" ofusca a racionalidade estatística.
              </p>
              <p className="small border-top border-warning pt-2">
                <strong>⚖️ Realidade Matemática:</strong> Este jogo está configurado com <strong>15% de Margem da Casa</strong> (RTP de 85%), que é o exato limite máximo de exploração permitido pela <strong>Portaria SPA/MF nº 1.207/2024</strong> no Brasil para jogos online.
              </p>
              <button className="btn btn-warning mt-2 fw-bold text-dark w-100" onClick={closeIntervention}>
                Entendi a armadilha
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default React.memo(CrashGame);
