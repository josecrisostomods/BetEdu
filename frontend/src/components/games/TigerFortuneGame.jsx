import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle, BadgeDollarSign, Clock3, Flame, Gem, ShieldCheck, Sparkles, Trophy,
} from 'lucide-react';
import GameTutorial from '../GameTutorial';
import GameMathBadge from '../GameMathBadge';
import { TIGER_SYMBOLS, useTigerFortuneLogic } from '../../hooks/useTigerFortuneLogic';

const BET_PRESETS = [2, 5, 10, 25, 50, 100];

const formatBRL = (value) => `R$ ${Number(value).toFixed(2)}`;

const TigerFortuneGame = () => {
  const {
    grid,
    betAmount,
    setBetAmount,
    isSpinning,
    highlightedIndexes,
    winningLines,
    lastMultiplier,
    lastWinAmount,
    recentRounds,
    resultMessage,
    tigerCount,
    lossStreak,
    nearMissCount,
    showVolatilityAlert,
    spin,
    closeVolatilityAlert,
  } = useTigerFortuneLogic();

  const demoJackpot = 88421.5 + (recentRounds.length * 37.25) + (tigerCount * 18.5);

  return (
    <div className="tiger-pro-game">
      <section className="tiger-pro-header">
        <div>
          <p className="game-kicker">Tiger Fortune educativo</p>
          <h2>Tiger Fortune com leitura profissional de risco</h2>
          <p>Visual premium, RTP visivel, linhas claras e historico para mostrar que brilho nao muda probabilidade.</p>
        </div>
        <div className="tiger-header-actions">
          <GameTutorial gameId="tigerFortune" />
          <div className="tiger-jackpot-pill">
            <Gem size={18} />
            <span>Jackpot demo</span>
            <strong>{formatBRL(demoJackpot)}</strong>
          </div>
        </div>
      </section>

      <div className="tiger-pro-layout">
        <section className="tiger-cabinet">
          <div className="tiger-cabinet-top">
            <div>
              <span className="tiger-brand">FORTUNE TIGER</span>
              <strong>3x3 | 5 linhas | Wild substitui simbolos</strong>
            </div>
            <div className="tiger-live-badges">
              <span>RTP 96%</span>
              <span>Volatilidade alta</span>
              <span>{winningLines.length}/5 linhas</span>
            </div>
          </div>

          <div className="tiger-stage">
            <div className="tiger-payline-label left">L1</div>
            <div className="tiger-payline-label right">L5</div>
            <div className="tiger-grid" aria-live="polite">
              {grid.map((item, index) => (
                <motion.div
                  key={`${item.id}-${index}`}
                  className={`tiger-cell ${item.id.toLowerCase()} ${highlightedIndexes.has(index) ? 'is-winning' : ''}`}
                  animate={isSpinning
                    ? { y: [0, -12, 12, 0], scale: [1, 0.94, 1.04, 1] }
                    : { y: 0, scale: highlightedIndexes.has(index) ? 1.05 : 1 }}
                  transition={isSpinning
                    ? { repeat: Infinity, duration: 0.28 + index * 0.02 }
                    : { type: 'spring', stiffness: 260, damping: 18 }}
                >
                  <span>{item.symbol}</span>
                  <small>{item.label}</small>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="tiger-result-strip">
            <div>
              <span>Resultado</span>
              <strong>{resultMessage}</strong>
            </div>
            <div>
              <span>Multiplicador</span>
              <strong>{lastMultiplier > 0 ? `${lastMultiplier}x` : '0x'}</strong>
            </div>
            <div>
              <span>Ultimo retorno</span>
              <strong>{formatBRL(lastWinAmount)}</strong>
            </div>
          </div>
        </section>

        <aside className="tiger-control-panel">
          <GameMathBadge rtp="96%" margin="4%" reference="Padrao comum divulgado em slots populares." />

          <div className="tiger-control-card">
            <div className="tiger-card-heading">
              <BadgeDollarSign size={18} />
              <span>Aposta</span>
            </div>
            <div className="bet-input-group">
              <span className="bet-input-prefix">R$</span>
              <input
                type="number"
                className="bet-input"
                value={betAmount}
                onChange={e => setBetAmount(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="Ex: 10"
                disabled={isSpinning}
              />
            </div>
            <div className="tiger-bet-presets" aria-label="Valores rapidos de aposta">
              {BET_PRESETS.map((amount) => (
                <button
                  type="button"
                  key={amount}
                  className={Number(betAmount) === amount ? 'active' : ''}
                  onClick={() => setBetAmount(amount)}
                  disabled={isSpinning}
                >
                  {amount}
                </button>
              ))}
            </div>
            <button className="game-btn game-btn-gold tiger-spin-btn" onClick={spin} disabled={isSpinning}>
              {isSpinning ? 'Girando...' : 'Girar'}
            </button>
          </div>

          <div className="tiger-meter-card">
            <div>
              <Flame size={18} />
              <span>Tigres na grade</span>
              <strong>{tigerCount}/3</strong>
            </div>
            <div>
              <AlertTriangle size={18} />
              <span>Quase-ganhos</span>
              <strong>{nearMissCount}</strong>
            </div>
            <div>
              <ShieldCheck size={18} />
              <span>Perdas seguidas</span>
              <strong>{lossStreak}</strong>
            </div>
          </div>

          <div className="tiger-paytable-pro">
            <div className="tiger-card-heading">
              <Trophy size={18} />
              <span>Pagamentos</span>
            </div>
            {TIGER_SYMBOLS.map((item) => (
              <div className="tiger-pay-row" key={item.id}>
                <span className="tiger-pay-symbol">{item.symbol}</span>
                <span>{item.label}</span>
                <strong>{item.id === 'TIGER' ? '40x Wild' : item.multiplier > 0 ? `${item.multiplier}x` : 'Baixo'}</strong>
              </div>
            ))}
          </div>

          <div className="tiger-rounds">
            <div className="tiger-card-heading">
              <Clock3 size={18} />
              <span>Historico recente</span>
            </div>
            {recentRounds.length === 0 ? (
              <p>Nenhuma rodada registrada ainda.</p>
            ) : (
              recentRounds.map((round) => (
                <div className={`tiger-round-row ${round.status}`} key={round.id}>
                  <span>{round.time}</span>
                  <strong>{round.label}</strong>
                  <em>{round.multiplier}</em>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {showVolatilityAlert && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="edu-alert" role="alertdialog" aria-modal="true">
              <div className="edu-alert-title warning">Alerta Educacional: volatilidade do tigrinho</div>
              <div className="edu-alert-body">
                Luz, som, quase-ganho e simbolos raros aumentam expectativa. Mesmo quando parece que faltou pouco,
                a rodada foi perda completa e o proximo giro nao ficou mais facil.
              </div>
              <div className="edu-alert-footer">
                <Sparkles size={16} /> Use o historico, RTP e valor apostado para separar entretenimento visual de probabilidade.
              </div>
              <button className="edu-alert-btn warning" onClick={closeVolatilityAlert}>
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
