import { useEffect, useRef, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { Brain, Gamepad2, Gauge, Users, FileText, Image as ImageIcon, FileSpreadsheet } from 'lucide-react';
import toast from 'react-hot-toast';
import { exportElementAsPng, exportDashboardCsv, exportDashboardPdf } from '../../utils/exportUtils';
import useAuthStore from '../../store/useAuthStore';
import useWalletStore from '../../store/useWalletStore';
import useTriggerStore from '../../store/useTriggerStore';
import BiasEducationPanel from '../BiasEducationPanel';
import { getTriggerLabel } from '../biasEducation';

const GAME_LABELS = {
  CRASH:     '🚀 Crash (Foguetinho)',
  ROULETTE:  '🎰 Roleta Européia',
  SLOTS:     '🍒 Caça-Níqueis',
  TIGER_FORTUNE: '🐯 Tiger Fortune',
  SPORTS:    '⚽ Apostas Esportivas',
  BLACKJACK: '🃏 Blackjack',
};

const StatCard = ({ title, value, color }) => (
  <div className="glass-panel p-4 text-center h-100">
    <p className="text-muted small mb-2 text-uppercase fw-semibold">{title}</p>
    <h2 className={`fw-bold mb-0 font-monospace ${color}`}>{value}</h2>
  </div>
);

const UserDashboard = () => {
  const profile = useAuthStore(s => s.profile);
  const { balance, balanceHistory, stats } = useWalletStore();
  const { triggers, loadUserTriggers } = useTriggerStore();

  useEffect(() => {
    if (profile?.id) {
      loadUserTriggers(profile.id);
    }
  }, [profile?.id, loadUserTriggers]);

  // KPIs globais computados a partir do objeto stats (Fix #3)
  const allGames = Object.values(stats);
  const totalPlays     = allGames.reduce((s, g) => s + g.totalPlays, 0);
  const totalWagered   = allGames.reduce((s, g) => s + g.totalWagered, 0);
  const totalReturned  = allGames.reduce((s, g) => s + g.totalReturned, 0);
  const globalPnl      = totalReturned - totalWagered;
  const returnRate = totalWagered > 0 ? (totalReturned / totalWagered) * 100 : 0;
  const topGame = Object.entries(stats)
    .map(([key, data]) => ({ key, label: GAME_LABELS[key] || key, plays: data.totalPlays }))
    .sort((a, b) => b.plays - a.plays)[0];
  const triggerRanking = Object.entries(
    triggers.reduce((acc, trigger) => {
      acc[trigger.trigger_type] = (acc[trigger.trigger_type] || 0) + 1;
      return acc;
    }, {})
  )
    .map(([type, count]) => ({ type, label: getTriggerLabel(type), count }))
    .sort((a, b) => b.count - a.count);
  const topTrigger = triggerRanking[0];

  const formatBRL = (n) => `R$ ${n.toFixed(2)}`;

  const chartRef = useRef(null);
  const [exporting, setExporting] = useState(false);

  const runExport = async (fn, okMsg) => {
    setExporting(true);
    try {
      await fn();
      toast.success(okMsg);
    } catch (e) {
      console.error(e);
      toast.error('Não foi possível exportar. Tente novamente.');
    } finally {
      setExporting(false);
    }
  };

  const handlePng = () => runExport(() => exportElementAsPng(chartRef.current, 'evolucao-saldo'), 'Gráfico salvo em PNG');
  const handleCsv = () => runExport(async () => exportDashboardCsv({ stats, gameLabels: GAME_LABELS, balanceHistory }), 'Dados salvos em CSV');
  const handlePdf = () => runExport(() => exportDashboardPdf({
    username: profile?.username,
    kpis: [
      ['Saldo atual', formatBRL(balance)],
      ['Total de jogadas', String(totalPlays)],
      ['Volume apostado', formatBRL(totalWagered)],
      ['Total retornado', formatBRL(totalReturned)],
      ['P&L (resultado liquido)', formatBRL(globalPnl)],
      ['Taxa de retorno', `${returnRate.toFixed(1)}%`],
    ],
    stats,
    gameLabels: GAME_LABELS,
    triggers: triggerRanking,
    chartElement: chartRef.current,
  }), 'Relatório PDF gerado');

  return (
    <div className="container-fluid text-white">
      <div className="mb-4">
        <h2 className="fw-bold mb-0 text-neon-green">Dashboard Analítico</h2>
        <p className="text-muted">Acompanhe a matemática implacável da Casa de Apostas atuando sobre o seu saldo.</p>
        <div className="d-flex flex-wrap gap-2">
          <button className="btn btn-success btn-sm d-flex align-items-center gap-2" onClick={handlePdf} disabled={exporting}>
            <FileText size={16} /> Relatório PDF
          </button>
          <button className="btn btn-outline-light btn-sm d-flex align-items-center gap-2" onClick={handlePng} disabled={exporting}>
            <ImageIcon size={16} /> Gráfico PNG
          </button>
          <button className="btn btn-outline-light btn-sm d-flex align-items-center gap-2" onClick={handleCsv} disabled={exporting}>
            <FileSpreadsheet size={16} /> Dados CSV
          </button>
        </div>
      </div>

      {/* KPIs Globais */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <StatCard title="Saldo Atual" value={formatBRL(balance)} color="text-warning" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Total de Jogadas" value={totalPlays} color="text-info" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Volume Apostado" value={formatBRL(totalWagered)} color="text-white" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="P&L (Resultado Líquido)"
            value={formatBRL(globalPnl)}
            color={globalPnl >= 0 ? 'text-neon-green' : 'text-neon-red'}
          />
        </div>
      </div>

      {/* Gráfico de Evolução do Saldo */}
      <div className="dashboard-insight-grid mb-4">
        <div className="dashboard-insight-card">
          <Brain size={22} />
          <span>Viés mais recorrente</span>
          <strong>{topTrigger ? topTrigger.label : 'Nenhum ainda'}</strong>
          <small>{topTrigger ? `${topTrigger.count} ativacao(oes)` : 'Jogue para formar historico.'}</small>
        </div>
        <div className="dashboard-insight-card">
          <Gauge size={22} />
          <span>Taxa de retorno</span>
          <strong>{returnRate ? `${returnRate.toFixed(1)}%` : '0%'}</strong>
          <small>Retorno dividido pelo volume apostado.</small>
        </div>
        <div className="dashboard-insight-card">
          <Gamepad2 size={22} />
          <span>Jogo mais usado</span>
          <strong>{topGame?.plays ? topGame.label : 'Nenhum ainda'}</strong>
          <small>{topGame?.plays ? `${topGame.plays} jogada(s)` : 'Sem jogadas registradas.'}</small>
        </div>
        <div className="dashboard-insight-card">
          <Users size={22} />
          <span>Perfil atual</span>
          <strong>{profile?.username || 'Usuario demo'}</strong>
          <small>Totais de usuarios ficam no painel admin.</small>
        </div>
      </div>

      <div className="glass-panel p-4 mb-4" ref={chartRef}>
        <h4 className="fw-bold mb-1">Evolução do Saldo ao Longo do Tempo</h4>
        <p className="text-muted small mb-4">Evidência matemática do House Edge drenando o capital a longo prazo.</p>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <AreaChart data={balanceHistory} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradSaldo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00ff64" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00ff64" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
              <XAxis dataKey="label" stroke="#555" tick={{ fill: '#888', fontSize: 11 }} />
              <YAxis stroke="#555" tick={{ fill: '#888', fontSize: 11 }} domain={['auto', 'auto']} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1a1d27', border: '1px solid #333', borderRadius: '8px', color: '#fff' }}
                formatter={(v) => [`R$ ${v.toFixed(2)}`, 'Saldo']}
              />
              <Area type="monotone" dataKey="saldo" stroke="#00ff64" strokeWidth={2} fillOpacity={1} fill="url(#gradSaldo)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Alerta educacional aparece após 10+ jogadas no vermelho */}
        {totalPlays >= 10 && globalPnl < 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="alert mb-0 mt-3 border-0" style={{ background: 'rgba(255,50,50,0.1)', color: '#ff7070' }}>
            <strong>💡 Análise Matemática:</strong> Com {totalPlays} jogadas, você já apostou {formatBRL(totalWagered)} e perdeu {formatBRL(Math.abs(globalPnl))} de forma líquida. Isso não é azar — é a matemática da margem da casa (House Edge) operando exatamente como projetado.
          </motion.div>
        )}
      </div>

      <div className="glass-panel p-4 mb-4">
        <BiasEducationPanel compact />
      </div>

      {/* Estatísticas INDIVIDUAIS por Jogo (Fix #3) */}
      <div className="glass-panel p-4">
        <h4 className="fw-bold mb-4">Desempenho Individual por Jogo</h4>
        <div className="table-responsive">
          <table className="table table-dark table-hover table-borderless align-middle mb-0">
            <thead>
              <tr className="border-bottom border-secondary text-muted text-uppercase small">
                <th>Jogo</th>
                <th className="text-end">Jogadas</th>
                <th className="text-end">Volume Apostado</th>
                <th className="text-end">Total Retornado</th>
                <th className="text-end">P&L</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(stats).map(([key, data]) => {
                if (data.totalPlays === 0) return null; // oculta jogos não usados
                const gamePnl = data.totalReturned - data.totalWagered;
                return (
                  <tr key={key}>
                    <td className="fw-bold">{GAME_LABELS[key] || key}</td>
                    <td className="text-end text-info">{data.totalPlays}</td>
                    <td className="text-end text-muted font-monospace">
                      {formatBRL(data.totalWagered)}
                    </td>
                    <td className="text-end text-success font-monospace">
                      {formatBRL(data.totalReturned)}
                    </td>
                    <td className={`text-end fw-bold font-monospace ${gamePnl >= 0 ? 'text-neon-green' : 'text-neon-red'}`}>
                      {gamePnl >= 0 ? '+' : ''}{formatBRL(gamePnl)}
                    </td>
                  </tr>
                );
              })}
              {totalPlays === 0 && (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-5">
                    Ainda não há jogadas registradas. Jogue em qualquer jogo para ver as estatísticas aqui.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
