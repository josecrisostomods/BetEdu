import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSlotsLogic } from '../../hooks/useSlotsLogic';
import GameTutorial from '../GameTutorial';

const PAYTABLE_DISPLAY = [
  { symbol: '7️⃣', name: 'Sete', mult: '50x' },
  { symbol: '💎', name: 'Diamante', mult: '20x' },
  { symbol: '🔔', name: 'Sino', mult: '10x' },
  { symbol: '🍒', name: 'Cereja', mult: '5x' },
  { symbol: '🍋', name: 'Limão', mult: '3x' },
];

const SlotsGame = () => {
  const {
    isSpinning,
    reels,
    betAmount,
    setBetAmount,
    lastWinMultiplier,
    showTriggerIntervention,
    spin,
    closeIntervention
  } = useSlotsLogic();

  const isWin = reels[0] === reels[1] && reels[1] === reels[2] && !isSpinning;

  return (
    <div className="slots-game">
      {/* Machine */}
      <div className="slots-machine">
        <div className="slots-machine-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>★ Caça-Níqueis ★</span>
          <GameTutorial gameId="slots" />
        </div>

        <div className="slots-reels-container">
          {reels.map((symbol, idx) => (
            <div key={idx} className="slot-reel">
              <motion.div
                animate={isSpinning
                  ? { y: [0, -80, 80, -60, 60, 0] }
                  : { y: 0 }
                }
                transition={isSpinning
                  ? { repeat: Infinity, duration: 0.3 + (idx * 0.12), ease: 'easeInOut' }
                  : { type: 'spring', stiffness: 300, damping: 15 }
                }
                style={{ position: 'relative', zIndex: 2 }}
              >
                {symbol}
              </motion.div>
            </div>
          ))}
        </div>

        {/* Win Message */}
        <AnimatePresence>
          {isWin && lastWinMultiplier && (
            <motion.div
              className="slots-win-message"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
            >
              🎉 VITÓRIA! {lastWinMultiplier}x
            </motion.div>
          )}
        </AnimatePresence>

        {/* Controls inline on machine */}
        <div style={{ width: '100%', marginTop: 24 }}>
          <div className="game-label">Valor da Aposta</div>
          <div className="bet-input-group" style={{ marginBottom: 16 }}>
            <span className="bet-input-prefix">R$</span>
            <input
              type="number"
              className="bet-input"
              value={betAmount}
              onChange={e => setBetAmount(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="Ex: 5"
              disabled={isSpinning}
            />
          </div>
          <button
            className="game-btn game-btn-gold"
            onClick={spin}
            disabled={isSpinning}
          >
            {isSpinning ? '🎰 GIRANDO...' : '🎰 JOGAR (SPIN)'}
          </button>
        </div>
      </div>

      {/* Sidebar — Paytable */}
      <div className="slots-sidebar">
        <div className="slots-paytable">
          <div className="slots-paytable-title">
            💰 Tabela de Pagamentos
          </div>
          {PAYTABLE_DISPLAY.map(({ symbol, name, mult }) => (
            <div key={symbol} className="paytable-row">
              <div className="paytable-symbols">
                <span>{symbol}</span>
                <span>{symbol}</span>
                <span>{symbol}</span>
              </div>
              <div className="paytable-multiplier">{mult}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Educational Alert */}
      <AnimatePresence>
        {showTriggerIntervention && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="edu-alert" role="alertdialog" aria-modal="true">
              <div className="edu-alert-title info">
                💡 Alerta Psicológico: Quase-Ganho (Near-Miss)
              </div>
              <div className="edu-alert-body">
                Reparou que os dois primeiros símbolos foram iguais e o terceiro parou bem pertinho de formar o trio?
                Isso não foi azar, foi <strong>programado</strong>. Esse efeito de Quase-Ganho libera uma descarga de dopamina no seu cérebro idêntica à de uma vitória real, fazendo você sentir que está "quase lá" e incentivando uma nova aposta, mesmo você tendo perdido dinheiro.
              </div>
              <button className="edu-alert-btn info" onClick={closeIntervention}>
                Estou ciente da manipulação
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default React.memo(SlotsGame);
