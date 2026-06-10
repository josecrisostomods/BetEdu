import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSportsLogic } from '../../hooks/useSportsLogic';
import GameTutorial from '../GameTutorial';

  const TEAM_COLORS = {
    'Flamengo': { bg: 'linear-gradient(135deg, #c62828, #8b0000)', text: '#fff' },
    'Palmeiras': { bg: 'linear-gradient(135deg, #2e7d32, #1b5e20)', text: '#fff' },
    'Lakers': { bg: 'linear-gradient(135deg, #fdb927, #552583)', text: '#fff' },
    'Warriors': { bg: 'linear-gradient(135deg, #1d428a, #ffc72c)', text: '#fff' },
    'LOUD': { bg: 'linear-gradient(135deg, #00ff00, #008000)', text: '#fff' },
    'paiN Gaming': { bg: 'linear-gradient(135deg, #ff0000, #800000)', text: '#fff' },
  };

  const SportsGame = () => {
    const {
      MATCHES,
      selectedMatchId,
      setSelectedMatchId,
      activeMatch,
      betSlip,
      betAmount,
      setBetAmount,
      isProcessing,
      matchResult,
      showOverroundAlert,
      addToBetSlip,
      placeBet,
      closeAlert,
      clearBetSlip
    } = useSportsLogic();

    return (
      <div className="sports-game">
        <div className="sports-match-panel">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, color: 'var(--neon-green)' }}>Apostas Esportivas</h2>
            <GameTutorial gameId="sports" />
          </div>

          {/* Match Selector */}
          <div className="sports-match-selector" style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
            {MATCHES.map(m => (
              <button
                key={m.id}
                className={`roulette-color-btn ${selectedMatchId === m.id ? 'selected' : ''}`}
                onClick={() => setSelectedMatchId(m.id)}
                style={{ padding: '8px 16px', fontSize: '0.9rem', borderRadius: '4px' }}
              >
                {m.sport}: {m.teamA} x {m.teamB}
              </button>
            ))}
          </div>

          {/* Match Header */}
          <div className="sports-match-header">
            <div className="sports-team">
              <div
                className="sports-team-badge"
                style={{ background: TEAM_COLORS[activeMatch.teamA]?.bg || '#333' }}
              >
                {activeMatch.teamA.substring(0, 3).toUpperCase()}
              </div>
              <div className="sports-team-name">{activeMatch.teamA}</div>
            </div>

            <div className="sports-vs">VS</div>

            <div className="sports-team">
              <div
                className="sports-team-badge"
                style={{ background: TEAM_COLORS[activeMatch.teamB]?.bg || '#333' }}
              >
                {activeMatch.teamB.substring(0, 3).toUpperCase()}
              </div>
              <div className="sports-team-name">{activeMatch.teamB}</div>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <span className="sports-league-tag">🏆 {activeMatch.sport}</span>
          </div>

          {/* Markets */}
          {Object.entries(activeMatch.markets).map(([marketKey, market]) => (
          <div key={marketKey} className="sports-market">
            <div className="sports-market-title">{market.title}</div>
            <div className="sports-odds-row">
              {market.options.map((opt) => (
                <motion.div
                  key={opt.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`sports-odd-btn ${betSlip?.selection === opt.label ? 'selected' : ''}`}
                  onClick={() => !isProcessing && addToBetSlip(marketKey, opt)}
                >
                  <div className="sports-odd-label">{opt.label}</div>
                  <div className="sports-odd-value">{opt.odds.toFixed(2)}</div>
                </motion.div>
              ))}
            </div>
          </div>
        ))}

        {/* Overround Alert */}
        <AnimatePresence>
          {showOverroundAlert && (
            <motion.div
              className="sports-overround-alert"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <h5>💡 Alerta Psicológico: O "Juice" (Overround)</h5>
              <p>
                Note as cotações. Se você somar as probabilidades implícitas de Vitória, Empate e Derrota, o total sempre passará de 100% (ex: 108%). Esses 8% extras são a <strong>margem de lucro matemático da casa (Juice)</strong>. Você não está apostando contra outros jogadores, está pagando uma taxa garantida à casa em todas as apostas, independente de quem vencer o jogo.
              </p>
              <button
                className="edu-alert-btn warning"
                style={{ marginTop: 8 }}
                onClick={closeAlert}
              >
                Reconhecer Viés Matemático
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bet Slip Sidebar */}
      <div className="sports-betslip">
        <div className="betslip-title">🎫 Boletim de Apostas</div>

        {!betSlip ? (
          <div className="betslip-empty">
            <div style={{ fontSize: '2rem', marginBottom: 8, opacity: 0.3 }}>🎟️</div>
            Clique em uma cotação para adicionar ao boletim.
          </div>
        ) : (
          <>
            <div className="betslip-selection">
              <button className="betslip-selection-close" onClick={clearBetSlip}>✕</button>
              <div className="betslip-market-name">{betSlip.market}</div>
              <div className="betslip-pick">{betSlip.selection}</div>
              <div className="betslip-odds">Odd: {betSlip.odds.toFixed(2)}</div>
            </div>

            <div className="game-label">Valor da Aposta</div>
            <div className="bet-input-group" style={{ marginBottom: 16 }}>
              <span className="bet-input-prefix">R$</span>
              <input
                type="number"
                className="bet-input"
                value={betAmount === 0 ? '' : betAmount}
                onChange={e => setBetAmount(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="Ex: 10"
                disabled={isProcessing}
              />
            </div>

            <div className="betslip-return">
              <span>Retorno Potencial:</span>
              <span className="betslip-return-value">
                R$ {(betAmount * betSlip.odds).toFixed(2)}
              </span>
            </div>

            <button
              className="game-btn game-btn-primary"
              onClick={placeBet}
              disabled={isProcessing}
            >
              {isProcessing ? '⏳ PROCESSANDO...' : '✅ CONFIRMAR APOSTA'}
            </button>

            {/* Result */}
            <AnimatePresence>
              {matchResult && (
                <motion.div
                  className={`sports-result ${matchResult.won ? 'won' : 'lost'}`}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  {matchResult.won ? '🎉' : '❌'} {matchResult.details}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
};

export default React.memo(SportsGame);
