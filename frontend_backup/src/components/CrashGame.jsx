import React, { useState, useEffect, useRef } from 'react';
import './CrashGame.css'; // Estilizações ricas e animações

const CrashGame = ({ userId, balance }) => {
  const [multiplier, setMultiplier] = useState(1.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasCrashed, setHasCrashed] = useState(false);
  const [crashPoint, setCrashPoint] = useState(0);
  const [betAmount, setBetAmount] = useState(10);
  const [showTriggerIntervention, setShowTriggerIntervention] = useState(false);

  // Ref para simular os jogadores (Comportamento de Manada)
  const [fakePlayers, setFakePlayers] = useState([
    { name: 'João99', bet: 50, cashedOut: false, winAmount: 0 },
    { name: 'Maria_x', bet: 200, cashedOut: false, winAmount: 0 },
    { name: 'PedroK', bet: 1000, cashedOut: false, winAmount: 0 },
  ]);

  const intervalRef = useRef(null);

  const startGame = () => {
    // Matemática: 3 a 5% das vezes, quebra no 1.00x instantaneamente
    const isInstantCrash = Math.random() < 0.05;
    const targetCrash = isInstantCrash ? 1.0 : Math.max(1.01, (Math.random() * 5).toFixed(2));

    setCrashPoint(targetCrash);
    setIsPlaying(true);
    setHasCrashed(false);
    setMultiplier(1.0);
    setShowTriggerIntervention(false);

    // Reset fake players
    setFakePlayers(fakePlayers.map(p => ({ ...p, cashedOut: false, winAmount: 0 })));

    intervalRef.current = setInterval(() => {
      setMultiplier(prev => {
        const next = prev + 0.05;

        // Simular comportamento de manada: jogadores falsos sacando
        if (next > 1.5 && Math.random() > 0.8) {
          simulateFakePlayerCashout(next);
        }

        if (next >= targetCrash) {
          clearInterval(intervalRef.current);
          handleCrash();
          return targetCrash;
        }
        return next;
      });
    }, 100);
  };

  const simulateFakePlayerCashout = (currentMult) => {
    setFakePlayers(prev => {
      const active = prev.filter(p => !p.cashedOut);
      if (active.length > 0) {
        const pIndex = prev.findIndex(p => p.name === active[0].name);
        const newPlayers = [...prev];
        newPlayers[pIndex] = {
          ...newPlayers[pIndex],
          cashedOut: true,
          winAmount: (newPlayers[pIndex].bet * currentMult).toFixed(2)
        };
        return newPlayers;
      }
      return prev;
    });
  };

  const handleCrash = () => {
    setIsPlaying(false);
    setHasCrashed(true);

    // Intervenção Psicológica: FOMO
    // Se o usuário não sacou e o crash ocorreu depois de outros "falsos" sacarem grandes quantias
    if (multiplier > 1.5) {
      setShowTriggerIntervention(true);
      registerTriggerBackend('FOMO_AND_HERD_BEHAVIOR');
    }
  };

  const cashOut = () => {
    if (!isPlaying || hasCrashed) return;
    clearInterval(intervalRef.current);
    setIsPlaying(false);

    // Sucesso, mas o educacional pode alertar sobre o vício do "lucro fácil" aqui
  };

  const registerTriggerBackend = async (triggerType) => {
    // Chamada fictícia para o Spring Boot
    /*
    await fetch('/api/triggers', {
      method: 'POST',
      body: JSON.stringify({ userId, gameType: 'CRASH', triggerType })
    });
    */
    console.log(`[TruthBet] Trigger registrado: ${triggerType}`);
  };

  return (
    <div className="crash-container">
      <div className="game-screen">
        <h1 className={`multiplier ${hasCrashed ? 'text-danger' : 'text-success'}`}>
          {multiplier.toFixed(2)}x
        </h1>
        {hasCrashed && <h2 className="crash-text">CRASHED!</h2>}
      </div>

      <div className="controls">
        <input
          type="number"
          value={betAmount}
          onChange={e => setBetAmount(e.target.value)}
          disabled={isPlaying}
          className="form-control"
        />
        {!isPlaying ? (
          <button className="btn btn-primary" onClick={startGame}>Apostar</button>
        ) : (
          <button className="btn btn-success" onClick={cashOut}>Sacar</button>
        )}
      </div>

      <div className="herd-behavior-panel">
        <h3>Apostas Ao Vivo (Fictício)</h3>
        <ul>
          {fakePlayers.map((p, idx) => (
            <li key={idx} className={p.cashedOut ? 'text-success' : 'text-muted'}>
              {p.name}: Apostou R${p.bet}
              {p.cashedOut && ` -> Sacou R$${p.winAmount}`}
            </li>
          ))}
        </ul>
      </div>

      {showTriggerIntervention && (
        <div className="educational-alert alert alert-warning">
          <h4>💡 Alerta Psicológico: FOMO & Efeito Manada</h4>
          <p>
            Você viu outros "jogadores" sacando altos valores e sentiu que deveria esperar mais para lucrar também?
            Isso é o **FOMO (Fear of Missing Out)**. Os jogos manipulam nossa ganância e o medo de "ficar para trás"
            quando os outros estão "ganhando". Lembre-se: O crash pode ocorrer a 1.00x a qualquer momento (margem da casa).
          </p>
        </div>
      )}
    </div>
  );
};

export default CrashGame;
