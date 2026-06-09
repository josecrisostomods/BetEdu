import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Flame, ShieldCheck, Sparkles } from 'lucide-react';
import GameTutorial from '../GameTutorial';
import GameMathBadge from '../GameMathBadge';
import { TIGER_SYMBOLS, useTigerFortuneLogic } from '../../hooks/useTigerFortuneLogic';

const TigerFortuneGame = () => {
  const {
    grid,
    betAmount,
    setBetAmount,
    isSpinning,
    highlightedIndexes,
    winningLines,
    lastMultiplier,
    resultMessage,
    tigerCount,
    lossStreak,
    nearMissCount,
    showVolatilityAlert,
    spin,
    closeVolatilityAlert,
  } = useTigerFortuneLogic();

  return (
    <div className="game-page tiger-page">
      <div className="game-hero game-hero-tiger">
        <div>
          <p className="game-kicker">Tiger Fortune educacional</p>
          <h2>O tigrinho bonito tambem precisa mostrar o risco</h2>
          <p>Um slot 3x3 original do BetEdu, com Tigre Wild, linhas de premio e alertas sobre volatilidade.</p>
        </div>
        <GameTutorial gameId="tigerFortune" />
      </div>

      <div className="row g-4 align-items-stretch">
        <div className="col-12 col-xl-8">
          <div className="tiger-machine h-100">
            <div className="tiger-machine-header">
              <div>
                <span>Tiger Fortune</span>
                <strong>Simulador educacional</strong>
              </div>
              <div className="tiger-bonus-meter">
                <Flame size={18} />
                <span>{tigerCount}/3 tigres</span>
              </div>
            </div>

            <div className="tiger-grid" aria-live="polite">
              {grid.map((item, index) => (
                <motion.div
                  key={`${item.id}-${index}`}
                  className={`tiger-cell ${item.id.toLowerCase()} ${highlightedIndexes.has(index) ? 'is-winning' : ''}`}
                  animate={isSpinning ? { y: [0, -8, 8, 0], scale: [1, 0.96, 1.04, 1] } : { y: 0, scale: 1 }}
                  transition={isSpinning ? { repeat: Infinity, duration: 0.32 + index * 0.015 } : { duration: 0.2 }}
                >
                  <span>{item.symbol}</span>
                  <small>{item.label}</small>
                </motion.div>
              ))}
            </div>

            <div className="tiger-result-strip">
              <div>
                <span className="text-muted small d-block">Resultado</span>
                <strong>{resultMessage}</strong>
              </div>
              <div>
                <span className="text-muted small d-block">Multiplicador</span>
                <strong>{lastMultiplier > 0 ? `${lastMultiplier}x` : '0x'}</strong>
              </div>
              <div>
                <span className="text-muted small d-block">Linhas</span>
                <strong>{winningLines.length}/8</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-4">
          <div className="game-side-panel h-100 tiger-side-panel">
            <GameMathBadge rtp="96%" margin="4%" reference="Inspirado no RTP divulgado para slots PG Soft." />
            <div>
              <p className="panel-label">Tabela de premios</p>
              <div className="paytable-list">
                {TIGER_SYMBOLS.map((item) => (
                  <div className="paytable-row" key={item.id}>
                    <span className="paytable-symbol">{item.symbol}</span>
                    <span>{item.label}</span>
                    <strong>{item.id === 'TIGER' ? '40x Wild' : item.multiplier > 0 ? `${item.multiplier}x` : 'Baixo'}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="tiger-education-stack">
              <div>
                <Sparkles size={20} />
                <span>8 linhas: horizontais, verticais e diagonais.</span>
              </div>
              <div>
                <ShieldCheck size={20} />
                <span>O Tigre substitui simbolos, mas nao garante premio.</span>
              </div>
              <div>
                <AlertTriangle size={20} />
                <span>{nearMissCount} quase-ganho(s), {lossStreak} perda(s) seguida(s).</span>
              </div>
            </div>

            <div className="bet-control-card">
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
              <button className="btn btn-primary-custom tiger-spin-btn w-100 fw-bold py-3 fs-5 text-uppercase mt-3" onClick={spin} disabled={isSpinning}>
                {isSpinning ? 'Girando...' : 'Girar tigrinho'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showVolatilityAlert && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="educational-alert alert alert-warning shadow-lg" role="alertdialog" aria-modal="true">
              <h4>Alerta Educacional: volatilidade do tigrinho</h4>
              <p>
                Slots com tema de fortuna usam luz, som, quase-ganho e simbolos raros para manter a expectativa alta.
                Mesmo quando parece que faltou pouco, a rodada foi uma perda. O proximo giro nao fica mais facil por
                causa do resultado anterior.
              </p>
              <p className="small mb-0">
                Observe o saldo, o numero de rodadas e a tabela de premios antes de girar novamente.
              </p>
              <button className="btn btn-warning mt-3 fw-bold text-dark w-100" onClick={closeVolatilityAlert}>
                Entendi a volatilidade
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default React.memo(TigerFortuneGame);
