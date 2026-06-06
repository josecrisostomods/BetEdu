import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCrashLogic } from '../../hooks/useCrashLogic';

const PLAYER_COLORS = ['#a855f7', '#3b82f6', '#f59e0b'];
const PLAYER_INITIALS = ['J', 'M', 'P'];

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

  const getMultiplierClass = () => {
    if (hasCrashed) return 'crashed';
    if (isPlaying) return 'rising';
    return 'idle';
  };

  return (
    <div className="crash-game">
      {/* Main Screen */}
      <div className="crash-screen">
        <div className="crash-rocket-container">
          {isPlaying && (
            <motion.div
              className="crash-rocket flying"
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 0.8 }}
            >
              🚀
            </motion.div>
          )}
          {hasCrashed && (
            <motion.div
              className="crash-rocket"
              initial={{ scale: 1 }}
              animate={{ scale: 0, opacity: 0, rotate: 45 }}
              transition={{ duration: 0.5 }}
            >
              💥
            </motion.div>
          )}
          {!isPlaying && !hasCrashed && (
            <div className="crash-rocket" style={{ opacity: 0.3 }}>🚀</div>
          )}
        </div>

        <motion.div
          className={`crash-multiplier ${getMultiplierClass()}`}
          animate={isPlaying ? { scale: [1, 1.03, 1] } : { scale: 1 }}
          transition={{ repeat: isPlaying ? Infinity : 0, duration: 0.6 }}
          translate="no"
        >
          {multiplier.toFixed(2)}x
        </motion.div>

        <AnimatePresence>
          {hasCrashed && (
            <motion.div
              className="crash-status-text busted"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              CRASHED!
            </motion.div>
          )}
          {isPlaying && (
            <motion.div
              className="crash-status-text live"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              ● AO VIVO
            </motion.div>
          )}
          {!isPlaying && !hasCrashed && (
            <div className="crash-status-text waiting">
              Faça sua aposta
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Sidebar */}
      <div className="crash-sidebar">
        {/* Controls */}
        <div className="crash-controls">
          <div className="game-label">Valor da Aposta</div>
          <div className="bet-input-group" style={{ marginBottom: 16 }}>
            <span className="bet-input-prefix">R$</span>
            <input
              type="number"
              className="bet-input"
              value={betAmount}
              onChange={e => setBetAmount(e.target.value === '' ? '' : Number(e.target.value))}
              disabled={isPlaying}
              placeholder="Ex: 10"
              aria-label="Valor da Aposta"
            />
          </div>

          {!isPlaying ? (
            <button
              className="game-btn game-btn-primary"
              onClick={startGame}
              aria-label="Iniciar Jogo"
            >
              🚀 Apostar
            </button>
          ) : (
            <button
              className="game-btn game-btn-gold"
              onClick={cashOut}
              aria-label="Sacar Dinheiro"
            >
              💰 Sacar {(betAmount * multiplier).toFixed(2)}
            </button>
          )}
        </div>

        {/* Live Players */}
        <div className="crash-players-panel">
          <div className="crash-players-title">
            <span className="live-dot" />
            Apostas ao Vivo (Fictício)
          </div>

          {fakePlayers.map((p, idx) => (
            <motion.div
              key={idx}
              className="crash-player-row"
              initial={p.cashedOut ? { backgroundColor: 'rgba(0, 255, 100, 0.05)' } : {}}
              animate={p.cashedOut ? { backgroundColor: 'rgba(0, 255, 100, 0.08)' } : { backgroundColor: 'transparent' }}
            >
              <div className="crash-player-info">
                <div
                  className="crash-player-avatar"
                  style={{ background: PLAYER_COLORS[idx] }}
                >
                  {PLAYER_INITIALS[idx]}
                </div>
                <div>
                  <div className="crash-player-name">{p.name}</div>
                  <div className="crash-player-bet">R$ {p.bet}</div>
                </div>
              </div>
              <div className={`crash-player-cashout ${p.cashedOut ? '' : 'pending'}`}>
                {p.cashedOut ? `+R$ ${p.winAmount}` : '—'}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Educational Alert */}
      <AnimatePresence>
        {showTriggerIntervention && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="edu-alert" role="alertdialog" aria-modal="true">
              <div className="edu-alert-title warning">
                💡 Alerta Psicológico: FOMO & Efeito Manada
              </div>
              <div className="edu-alert-body">
                Você viu outros "jogadores" sacando altos valores e sentiu que deveria esperar mais para lucrar também?
                Isso é o <strong>FOMO (Fear of Missing Out)</strong>. O medo de "ficar para trás" ofusca a racionalidade estatística.
              </div>
              <div className="edu-alert-footer">
                <strong>⚖️ Realidade Matemática:</strong> Este jogo está configurado com <strong>15% de Margem da Casa</strong> (RTP de 85%), que é o exato limite máximo de exploração permitido pela <strong>Portaria SPA/MF nº 1.207/2024</strong> no Brasil para jogos online.
              </div>
              <button className="edu-alert-btn warning" onClick={closeIntervention}>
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
