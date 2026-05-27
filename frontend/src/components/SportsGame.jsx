import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSportsLogic } from '../hooks/useSportsLogic';

const SportsGame = () => {
  const {
    matchData,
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
    <div className="container-fluid text-white">
      <div className="row">
        {/* Principal - Mercados */}
        <div className="col-12 col-lg-8">
          <div className="glass-panel p-4 mb-4">
            <h3 className="fw-bold mb-1 text-uppercase text-neon-green">
              ⚽ {matchData.teamA} <span className="text-muted">vs</span> {matchData.teamB}
            </h3>
            <p className="text-muted small mb-4">Série A - Brasileirão</p>

            {Object.entries(matchData.markets).map(([marketKey, market]) => (
              <div key={marketKey} className="mb-4">
                <h5 className="border-bottom border-secondary pb-2 mb-3">{market.title}</h5>
                <div className="d-flex gap-2 flex-wrap">
                  {market.options.map((opt) => (
                    <motion.div
                      key={opt.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`flex-grow-1 p-3 text-center rounded cursor-pointer transition-all ${
                        betSlip?.selection === opt.label
                          ? 'bg-neon-green text-dark fw-bold shadow-lg'
                          : 'border border-secondary'
                      }`}
                      style={{
                        cursor: 'pointer',
                        minWidth: '100px',
                        backgroundColor: betSlip?.selection === opt.label ? undefined : 'rgba(255,255,255,0.06)',
                      }}
                      onClick={() => !isProcessing && addToBetSlip(marketKey, opt)}
                    >
                      {/* FIX #1: text-white explícito garante contraste no estado não-selecionado */}
                      <div className={`small mb-1 fw-semibold ${betSlip?.selection === opt.label ? 'text-dark' : 'text-white'}`}>
                        {opt.label}
                      </div>
                      <div className={`fs-5 fw-bold ${betSlip?.selection === opt.label ? 'text-dark' : 'text-warning'}`}>
                        {opt.odds.toFixed(2)}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <AnimatePresence>
            {showOverroundAlert && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="alert alert-warning bg-dark border-warning text-warning">
                <h5 className="fw-bold">💡 Alerta Psicológico: O "Juice" (Overround)</h5>
                <p className="mb-0">
                  Note as cotações. Se você somar as probabilidades implícitas de Vitória, Empate e Derrota, o total sempre passará de 100% (ex: 108%). Esses 8% extras são a <strong>margem de lucro matemático da casa (Juice)</strong>. Você não está apostando contra outros jogadores, está pagando uma taxa garantida à casa em todas as apostas, independente de quem vencer o jogo.
                </p>
                <button className="btn btn-sm btn-outline-warning mt-3" onClick={closeAlert}>Reconhecer Viés Matemático</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bet Slip (Boletim) Sidebar */}
        <div className="col-12 col-lg-4">
          <div className="glass-panel p-3 sticky-top" style={{ top: '90px' }}>
            <h4 className="border-bottom border-secondary pb-2 mb-3 fw-bold">Boletim de Apostas</h4>
            
            {!betSlip ? (
              <div className="text-center text-muted py-5">
                <p>Clique em uma cotação para adicionar ao boletim.</p>
              </div>
            ) : (
              <>
                <div className="bg-dark p-3 rounded mb-3 border border-secondary position-relative">
                  <button className="btn-close btn-close-white position-absolute top-0 end-0 m-2" onClick={clearBetSlip}></button>
                  <div className="small text-muted">{betSlip.market}</div>
                  <div className="fw-bold fs-5 text-neon-green">{betSlip.selection}</div>
                  <div className="fw-bold mt-2">Odd: {betSlip.odds.toFixed(2)}</div>
                </div>

                <div className="mb-3">
                  <label className="form-label text-muted small">Valor da Aposta</label>
                  <div className="input-group">
                    <span className="input-group-text bg-dark text-white border-secondary">R$</span>
                    <input 
                      type="number" 
                      className="form-control bg-dark text-white border-secondary fw-bold" 
                      value={betAmount || ''} 
                      onChange={e => setBetAmount(e.target.value ? Number(e.target.value) : 0)}
                      disabled={isProcessing}
                    />
                  </div>
                </div>

                <div className="d-flex justify-content-between mb-3 fw-bold">
                  <span>Retorno Potencial:</span>
                  <span className="text-neon-green">R$ {(betAmount * betSlip.odds).toFixed(2)}</span>
                </div>

                <button 
                  className={`btn w-100 py-3 fw-bold ${isProcessing ? 'btn-secondary' : 'bg-neon-green text-dark'}`}
                  onClick={placeBet}
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Processando Aposta...' : 'APOSTAR'}
                </button>

                {matchResult && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className={`mt-3 p-3 rounded text-center fw-bold ${matchResult.won ? 'bg-success text-white' : 'bg-danger text-white'}`}>
                    {matchResult.details}
                  </motion.div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default SportsGame;
