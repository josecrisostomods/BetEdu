import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock3, Rocket, TrendingUp, Users } from 'lucide-react';
import { useCrashLogic } from '../../hooks/useCrashLogic';
import GameTutorial from '../GameTutorial';

const formatBRL = (value) => `R$ ${Number(value).toFixed(2)}`;

const CrashGame = () => {
  const {
    phase,
    countdown,
    multiplier,
    betAmount,
    setBetAmount,
    showTriggerIntervention,
    fakePlayers,
    userState,
    placeBet,
    cashOut,
    closeIntervention
  } = useCrashLogic();

  const isPlaying = phase === 'PLAYING';
  const hasCrashed = phase === 'CRASHED';

  const getMultiplierClass = () => {
    if (hasCrashed) return 'crashed';
    if (isPlaying) return 'rising';
    return 'idle';
  };

  const liveCount = fakePlayers.filter(p => p.status === 'live').length;
  const cashoutCount = fakePlayers.filter(p => p.status === 'cashed_out').length;
  const tableVolume = fakePlayers.reduce((sum, player) => sum + Number(player.bet), 0);

  const statusLabelFor = (player) => {
    if (player.status === 'cashed_out') return `${player.cashoutMultiplier}x`;
    if (player.status === 'crashed') return 'Perdeu';
    return isPlaying ? 'Ao vivo' : 'Na fila';
  };

  const renderBetButton = () => {
    if (phase === 'WAITING') {
      if (userState === 'idle') {
        return (
          <button
            className="game-btn game-btn-primary"
            onClick={placeBet}
            aria-label="Apostar"
          >
            Apostar
          </button>
        );
      }
      return (
        <button className="game-btn" disabled style={{ background: '#333', color: '#999' }}>
          Aposta Registrada
        </button>
      );
    }

    if (phase === 'PLAYING') {
      if (userState === 'playing') {
        return (
          <button
            className="game-btn game-btn-gold"
            onClick={cashOut}
            aria-label="Sacar Dinheiro"
          >
            Sacar {formatBRL(betAmount * multiplier)}
          </button>
        );
      }
      if (userState === 'cashed_out') {
        return (
          <button className="game-btn" disabled style={{ background: 'rgba(0, 255, 100, 0.2)', color: '#00ff64' }}>
            Sacado com Sucesso!
          </button>
        );
      }
      return (
        <button className="game-btn" disabled style={{ background: '#333', color: '#999' }}>
          Aguarde a próxima rodada
        </button>
      );
    }

    return (
      <button className="game-btn" disabled style={{ background: '#333', color: '#999' }}>
        Aguarde...
      </button>
    );
  };

  return (
    <div className="crash-game">
      <div className="game-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="game-title-icon">🚀</span>
          <span className="text-neon-green" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Crash (Foguetinho)</span>
        </div>
        <GameTutorial gameId="crash" />
      </div>
      <div className="crash-screen">
        <div className="crash-rocket-container">
          {isPlaying && (
            <motion.div
              className="crash-rocket flying"
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 0.8 }}
            >
              <Rocket size={54} />
            </motion.div>
          )}
          {hasCrashed && (
            <motion.div
              className="crash-rocket"
              initial={{ scale: 1 }}
              animate={{ scale: 0, opacity: 0, rotate: 45 }}
              transition={{ duration: 0.5 }}
            >
              CRASH
            </motion.div>
          )}
          {!isPlaying && !hasCrashed && (
            <div className="crash-rocket" style={{ opacity: 0.35 }}><Rocket size={54} /></div>
          )}
        </div>

        <motion.div
          className={`crash-multiplier ${getMultiplierClass()}`}
          animate={isPlaying ? { scale: [1, 1.03, 1] } : { scale: 1 }}
          transition={{ repeat: isPlaying ? Infinity : 0, duration: 0.6 }}
          translate="no"
        >
          {phase === 'WAITING' ? countdown.toFixed(1) + 's' : multiplier.toFixed(2) + 'x'}
        </motion.div>

        <AnimatePresence>
          {hasCrashed && (
            <motion.div
              className="crash-status-text busted"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              CRASHED
            </motion.div>
          )}
          {isPlaying && (
            <motion.div
              className="crash-status-text live"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              AO VIVO
            </motion.div>
          )}
          {phase === 'WAITING' && (
            <div className="crash-status-text waiting">
              Iniciando em breve...
            </div>
          )}
        </AnimatePresence>
      </div>

      <div className="crash-sidebar">
        <div className="crash-controls">
          <div className="game-label">Valor da Aposta</div>
          <div className="bet-input-group" style={{ marginBottom: 16 }}>
            <span className="bet-input-prefix">R$</span>
            <input
              type="number"
              className="bet-input"
              value={betAmount}
              onChange={e => setBetAmount(e.target.value === '' ? '' : Number(e.target.value))}
              disabled={phase !== 'WAITING' || userState !== 'idle'}
              placeholder="Ex: 10"
              aria-label="Valor da Aposta"
            />
          </div>

          {renderBetButton()}
        </div>

        <div className="crash-players-panel">
          <div className="crash-players-title">
            <span className="live-dot" />
            Mesa ao vivo ficticia
          </div>

          <div className="crash-live-summary">
            <div>
              <Users size={15} />
              <span>{liveCount}/{fakePlayers.length} ao vivo</span>
            </div>
            <div>
              <TrendingUp size={15} />
              <span>{formatBRL(tableVolume)}</span>
            </div>
            <div>
              <span className="summary-dot" />
              <span>{cashoutCount} saques</span>
            </div>
          </div>

          <div className="crash-player-list">
            <AnimatePresence initial={false}>
              {fakePlayers.map((player) => (
                <motion.div
                  key={player.id}
                  layout
                  className={`crash-player-row status-${player.status}`}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                >
                  <div className="crash-player-info">
                    <div className="crash-player-avatar" style={{ background: player.color }}>
                      {player.initials}
                    </div>
                    <div>
                      <div className="crash-player-name">{player.name}</div>
                      <div className="crash-player-meta">
                        <span><Clock3 size={12} /> {player.joinedAtLabel}</span>
                        <span>entrada {player.entryMultiplier}x</span>
                      </div>
                    </div>
                  </div>
                  <div className="crash-player-side">
                    <span>{formatBRL(player.bet)}</span>
                    <strong className={`crash-player-status ${player.status}`}>
                      {statusLabelFor(player)}
                    </strong>
                    {player.status === 'cashed_out' && <em>+{formatBRL(player.winAmount)}</em>}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="crash-social-note">
            <strong>Educativo:</strong> nomes e valores sao ficticios. O objetivo e mostrar como prova social cria pressao.
          </div>
        </div>
      </div>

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
                Alerta Psicologico: FOMO e Efeito Manada
              </div>
              <div className="edu-alert-body">
                Ver apostadores ficticios sacando antes do crash pode dar vontade de esperar mais para copiar o resultado.
                Isso e prova social: o resultado dos outros nao muda o risco da sua rodada.
              </div>
              <div className="edu-alert-footer">
                Realidade matematica: este simulador usa RTP perto de 97% e margem de 3%. Rodadas boas nao removem a vantagem esperada da casa.
              </div>
              <button className="edu-alert-btn warning" onClick={closeIntervention}>
                Entendi a pressao social
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default React.memo(CrashGame);
