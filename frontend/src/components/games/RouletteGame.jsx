import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouletteLogic } from '../../hooks/useRouletteLogic';
import GameTutorial from '../GameTutorial';

const isRed = (num) => [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(num);

const RouletteGame = () => {
  const {
    isSpinning,
    resultNumber,
    resultColor,
    betAmount,
    setBetAmount,
    selectedBet,
    setSelectedBet,
    showTriggerIntervention,
    showIllusionControlIntervention,
    spin,
    closeIntervention
  } = useRouletteLogic();

  const wheelRef = useRef(null);
  const spinCountRef = useRef(0);

  const handleSpin = () => {
    spinCountRef.current += 1;
    // Animate wheel rotation
    if (wheelRef.current) {
      const extraSpins = 1440 + (spinCountRef.current * 360 * 3) + Math.random() * 360;
      wheelRef.current.style.transition = 'transform 2.5s cubic-bezier(0.17, 0.67, 0.12, 0.99)';
      wheelRef.current.style.transform = `rotate(${extraSpins}deg)`;
    }
    spin();
  };

  return (
    <div className="roulette-game">
      {/* Top Section: Wheel + Board */}
      <div className="roulette-top-section">
        {/* Wheel Panel */}
        <div className="roulette-wheel-panel">
          <div className="game-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <span className="game-title-icon">🎰</span>
              <span className="text-neon-green">Roleta Européia</span>
            </div>
            <GameTutorial gameId="roulette" />
          </div>

          <div className="roulette-wheel-wrapper">
            <div className="roulette-pointer" />
            <div className="roulette-wheel-outer">
              <div
                className="roulette-wheel-inner"
                ref={wheelRef}
              />
              <div className="roulette-wheel-center">
                <AnimatePresence mode="wait">
                  {!isSpinning && resultNumber !== null ? (
                    <motion.div
                      key={resultNumber}
                      className="roulette-result-badge"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      style={{
                        color: resultColor === 'RED' ? '#e53935' :
                               resultColor === 'GREEN' ? '#2e7d32' : '#fff'
                      }}
                    >
                      {resultNumber}
                    </motion.div>
                  ) : (
                    <div className="roulette-result-badge" style={{ color: 'var(--text-muted)' }}>
                      {isSpinning ? '...' : '?'}
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Betting Board Panel */}
        <div className="roulette-board-panel">
          <div className="game-label">Apostas Externas (2x a 3x)</div>
          <div className="roulette-color-btns" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              className={`roulette-color-btn red ${selectedBet === 'RED' ? 'selected' : ''}`}
              onClick={() => setSelectedBet('RED')}
            >
              Vermelho (2x)
            </button>
            <button
              className={`roulette-color-btn black ${selectedBet === 'BLACK' ? 'selected' : ''}`}
              onClick={() => setSelectedBet('BLACK')}
            >
              Preto (2x)
            </button>
            <button
              className={`roulette-color-btn ${selectedBet === '1-18' ? 'selected' : ''}`}
              onClick={() => setSelectedBet('1-18')}
              style={{ background: '#333' }}
            >
              1 a 18 (2x)
            </button>
            <button
              className={`roulette-color-btn ${selectedBet === '19-36' ? 'selected' : ''}`}
              onClick={() => setSelectedBet('19-36')}
              style={{ background: '#333' }}
            >
              19 a 36 (2x)
            </button>
            <button
              className={`roulette-color-btn ${selectedBet === '1-12' ? 'selected' : ''}`}
              onClick={() => setSelectedBet('1-12')}
              style={{ background: '#444' }}
            >
              1ª Dúzia (3x)
            </button>
            <button
              className={`roulette-color-btn ${selectedBet === '13-24' ? 'selected' : ''}`}
              onClick={() => setSelectedBet('13-24')}
              style={{ background: '#444' }}
            >
              2ª Dúzia (3x)
            </button>
            <button
              className={`roulette-color-btn ${selectedBet === '25-36' ? 'selected' : ''}`}
              onClick={() => setSelectedBet('25-36')}
              style={{ background: '#444' }}
            >
              3ª Dúzia (3x)
            </button>
          </div>

          <div className="game-label" style={{ marginTop: 16 }}>Tapete de Apostas (Pagamento 36x para número exato)</div>
          <div className="roulette-grid-wrapper">
            <div className="roulette-grid">
              <div
                className={`grid-cell green ${selectedBet === 0 ? 'selected' : ''}`}
                onClick={() => setSelectedBet(0)}
                title="Apostar no Zero"
              >
                0
              </div>
              {Array.from({length: 36}, (_, i) => i + 1).map(num => {
                const colorClass = isRed(num) ? 'red' : 'black';
                return (
                  <div
                    key={num}
                    className={`grid-cell ${colorClass} ${selectedBet === num ? 'selected' : ''}`}
                    onClick={() => setSelectedBet(num)}
                    title={`Apostar no número ${num}`}
                  >
                    {num}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="roulette-controls">
        <div className="bet-section">
          <div className="game-label">Valor da Aposta</div>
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
        </div>
        <div style={{ flex: 2 }}>
          <div className="game-label">&nbsp;</div>
          <button
            className="game-btn game-btn-primary"
            onClick={handleSpin}
            disabled={isSpinning}
          >
            {isSpinning ? '🎲 GIRANDO...' : '🎰 APOSTAR E GIRAR'}
          </button>
        </div>
      </div>

      {/* Educational Alerts */}
      <AnimatePresence>
        {showTriggerIntervention && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="edu-alert" role="alertdialog" aria-modal="true">
              <div className="edu-alert-title danger">
                💡 Alerta Psicológico: Falácia do Jogador
              </div>
              <div className="edu-alert-body">
                Você errou a aposta várias vezes seguidas. Talvez pense: <em>"Agora TEM que sair, já demorou muito!"</em>.
                Isso é a <strong>Falácia do Jogador</strong>. A roleta não tem memória. As chances continuam sendo exatamente as mesmas a cada giro, independente do que aconteceu antes. E lembre-se: o zero verde (que você viu no tapete aliás) é a Vantagem Matemática (House Edge) invisível que quebra sua probabilidade de longo prazo.
              </div>
              <button className="edu-alert-btn danger" onClick={closeIntervention}>
                Compreendi o Viés
              </button>
            </div>
          </motion.div>
        )}

        {showIllusionControlIntervention && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="edu-alert" role="alertdialog" aria-modal="true">
              <div className="edu-alert-title warning">
                🎯 Alerta Psicológico: Ilusão de Controle
              </div>
              <div className="edu-alert-body">
                Você mudou sua aposta várias vezes antes de girar a roleta.
                Isso é a <strong>Ilusão de Controle</strong>: a crença de que você pode influenciar ou prever um resultado que é puramente aleatório e determinado por software (RNG). Trocar de aposta de última hora não altera a probabilidade real de ganhar.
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

export default React.memo(RouletteGame);
