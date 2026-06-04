import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouletteLogic } from '../hooks/useRouletteLogic';
import './Games.css'; 

const RouletteGame = () => {
  const {
    isSpinning,
    resultNumber,
    resultColor,
    betAmount,
    setBetAmount,
    selectedColor,
    setSelectedColor,
    showTriggerIntervention,
    showIllusionControlIntervention,
    spin,
    closeIntervention
  } = useRouletteLogic();

  // Função para saber a cor da casa na Roleta Européia
  const isRed = (num) => [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(num);

  return (
    <div className="container-fluid text-white">
      <div className="glass-panel p-3 p-md-5 mb-4 d-flex flex-column align-items-center">
        
        {/* Roleta Visual Animada */}
        <div className="wheel-container mb-5 shadow-lg">
          <motion.div 
            className="w-100 h-100 rounded-circle d-flex align-items-center justify-content-center roulette-wheel"
            animate={{ rotate: isSpinning ? 1440 : 0 }}
            transition={{ duration: 2.5, ease: "easeOut" }}
          >
            {/* O resultado aparece no meio após girar */}
            {!isSpinning && resultNumber !== null && (
              <motion.div 
                initial={{ scale: 0 }} 
                animate={{ scale: 1 }} 
                className={`fs-1 fw-bold rounded-circle d-flex align-items-center justify-content-center text-white border border-3 border-white roulette-result ${resultColor}`}
              >
                {resultNumber}
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Tapete de Apostas (Grid Realista) */}
        <div className="roulette-grid-wrapper w-100">
          <div className="roulette-grid mx-auto">
            <div 
              className={`grid-cell green ${selectedColor === 'GREEN' ? 'selected' : ''}`}
              onClick={() => setSelectedColor('GREEN')}
            >0</div>
            
            {Array.from({length: 36}, (_, i) => i + 1).map(num => {
              const colorClass = isRed(num) ? 'red' : 'black';
              // Para simplificação de aula, clicar no número seleciona a COR, pois o gatilho da falácia do jogador funciona nas cores.
              return (
                <div 
                  key={num} 
                  className={`grid-cell ${colorClass} ${selectedColor === (isRed(num) ? 'RED' : 'BLACK') ? 'selected' : ''}`}
                  onClick={() => setSelectedColor(isRed(num) ? 'RED' : 'BLACK')} 
                  title={`Apostar no ${isRed(num) ? 'Vermelho' : 'Preto'}`}
                >
                  {num}
                </div>
              );
            })}
          </div>
        </div>

        {/* Controles */}
        <div className="row w-100 mt-4 justify-content-center">
          <div className="col-12 col-md-4 mb-3">
            <label className="form-label fw-bold text-muted">Valor da Aposta</label>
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
              {isSpinning ? 'GIRANDO...' : 'APOSTAR E GIRAR'}
            </button>
          </div>
        </div>

      </div>

      <AnimatePresence>
        {showTriggerIntervention && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="educational-alert alert alert-danger shadow-lg educational-alert-roulette" role="alertdialog" aria-modal="true">
              <h4 className="text-neon-red fw-bold">💡 Alerta Psicológico: Falácia do Jogador</h4>
              <p>
                Você errou a cor várias vezes seguidas. Talvez pense: <em>"Agora a outra cor TEM que sair, já demorou muito!"</em>. 
                Isso é a <strong>Falácia do Jogador</strong>. A roleta não tem memória. A chance da bolinha cair no vermelho ou no preto continua sendo exatamente a mesma a cada giro (aprox. 48.6%), independente do que aconteceu antes. E lembre-se: o zero verde (que você viu no tapete aliás) é a Vantagem Matemática (House Edge) invisível que quebra sua probabilidade de longo prazo.
              </p>
              <button className="btn bg-neon-red text-white fw-bold w-100 mt-3" onClick={closeIntervention}>Compreendi o Viés</button>
            </div>
          </motion.div>
        )}

        {showIllusionControlIntervention && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="educational-alert alert alert-warning shadow-lg" role="alertdialog" aria-modal="true">
              <h4 className="text-warning fw-bold">🎯 Alerta Psicológico: Ilusão de Controle</h4>
              <p>
                Você mudou sua aposta e cor várias vezes antes de girar a roleta. 
                Isso é a <strong>Ilusão de Controle</strong>: a crença de que você pode influenciar ou prever um resultado que é puramente aleatório e determinado por software (RNG). Trocar de cor de última hora não altera a probabilidade real de ganhar.
              </p>
              <button className="btn btn-warning text-dark fw-bold w-100 mt-3" onClick={closeIntervention}>Compreendi o Viés</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default React.memo(RouletteGame);
