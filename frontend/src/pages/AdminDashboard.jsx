import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  Users, TrendingUp, TrendingDown, DollarSign, Gamepad2,
  Brain, RefreshCw, ChevronDown, ChevronUp, RotateCcw
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import useWalletStore from '../store/useWalletStore';
import { getTriggerLabel } from '../components/biasEducation';

const GAME_LABELS = {
  CRASH: '🚀 Crash',
  ROULETTE: '🎰 Roleta',
  SLOTS: '🍒 Slots',
  TIGER_FORTUNE: '🐯 Tiger Fortune',
  SPORTS: '⚽ Esportes',
  BLACKJACK: '🃏 Blackjack',
};

const PIE_COLORS = ['#00ff64', '#ff3232'];

const AdminDashboard = () => {
  const [allUsers, setAllUsers] = useState([]);
  const [allBets, setAllBets] = useState([]);
  const [allTriggers, setAllTriggers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedUser, setExpandedUser] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const adminResetUser = useWalletStore(s => s.adminResetUser);

  async function loadAllData() {
    setLoading(true);
    try {
      const [usersRes, betsRes, triggersRes] = await Promise.all([
        supabase.from('profiles').select('*').neq('role', 'ADMIN').order('created_at', { ascending: false }),
        supabase.from('bets_history').select('*').order('created_at', { ascending: false }).limit(5000),
        supabase.from('triggers_log').select('*').order('created_at', { ascending: false }).limit(5000),
      ]);
      setAllUsers(usersRes.data || []);
      setAllBets(betsRes.data || []);
      setAllTriggers(triggersRes.data || []);
    } catch (err) {
      console.error('Erro ao carregar dados admin:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void Promise.resolve().then(loadAllData);
  }, [refreshKey]);

  const handleResetUser = async (userId, username) => {
    if (!window.confirm(`Resetar o saldo e histórico de "${username}"? Isso apaga TUDO.`)) return;
    await adminResetUser(userId);
    setRefreshKey(k => k + 1);
  };

  // ─── KPIs ───
  const totalUsers = allUsers.length;
  const positiveUsers = allUsers.filter(u => {
    const uBets = allBets.filter(b => b.user_id === u.id);
    return uBets.reduce((acc, b) => acc + Number(b.pnl || 0), 0) >= 0;
  });
  const negativeUsers = allUsers.filter(u => {
    const uBets = allBets.filter(b => b.user_id === u.id);
    return uBets.reduce((acc, b) => acc + Number(b.pnl || 0), 0) < 0;
  });
  const avgBalance = totalUsers > 0
    ? allUsers.reduce((s, u) => s + Number(u.balance), 0) / totalUsers
    : 0;
  const totalBets = allBets.length;
  const totalTriggersCount = allTriggers.length;

  // ─── Gráfico Pizza: Positivos vs Negativos ───
  const pieData = [
    { name: 'Saldo Positivo', value: positiveUsers.length },
    { name: 'Saldo Negativo', value: negativeUsers.length },
  ];

  // ─── Gráfico Barras: Jogos mais populares ───
  const gameCountMap = {};
  allBets.forEach(b => {
    gameCountMap[b.game_type] = (gameCountMap[b.game_type] || 0) + 1;
  });
  const gameBarData = Object.entries(gameCountMap)
    .map(([game, count]) => ({ game: GAME_LABELS[game] || game, apostas: count }))
    .sort((a, b) => b.apostas - a.apostas);

  // ─── Gráfico Barras: Gatilhos mais ativados ───
  const triggerCountMap = {};
  allTriggers.forEach(t => {
    triggerCountMap[t.trigger_type] = (triggerCountMap[t.trigger_type] || 0) + 1;
  });
  const triggerBarData = Object.entries(triggerCountMap)
    .map(([type, count]) => ({ trigger: getTriggerLabel(type), ativacoes: count }))
    .sort((a, b) => b.ativacoes - a.ativacoes);
  const usersWithTriggers = new Set(allTriggers.map(t => t.user_id)).size;
  const avgBetsPerUser = totalUsers > 0 ? totalBets / totalUsers : 0;
  const topTrigger = triggerBarData[0];
  const topGame = gameBarData[0];

  // ─── Dados por usuário ───
  const getUserBets = (userId) => allBets.filter(b => b.user_id === userId);
  const getUserTriggers = (userId) => allTriggers.filter(t => t.user_id === userId);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="auth-spinner" style={{ width: 48, height: 48 }} />
      </div>
    );
  }

  return (
    <div className="container-fluid text-white pb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-0" style={{ color: '#ffd700' }}>👑 Painel do Administrador</h2>
          <p className="text-muted mb-0">Visão geral de todos os usuários e suas trajetórias</p>
        </div>
        <button className="btn btn-outline-warning" onClick={() => setRefreshKey(k => k + 1)}>
          <RefreshCw size={18} className="me-2" /> Atualizar
        </button>
      </div>

      {/* KPI Cards */}
      <div className="row g-3 mb-4">
        {[
          { icon: Users, label: 'Total de Usuários', value: totalUsers, color: '#6366f1' },
          { icon: TrendingUp, label: 'Saldo Positivo', value: positiveUsers.length, color: '#00ff64' },
          { icon: TrendingDown, label: 'Saldo Negativo', value: negativeUsers.length, color: '#ff3232' },
          { icon: DollarSign, label: 'Saldo Médio', value: `R$ ${avgBalance.toFixed(2)}`, color: '#f59e0b' },
          { icon: Gamepad2, label: 'Total de Apostas', value: totalBets, color: '#06b6d4' },
          { icon: Brain, label: 'Gatilhos Ativados', value: totalTriggersCount, color: '#a855f7' },
        ].map((kpi, i) => (
          <div key={i} className="col-6 col-md-4 col-xl-2">
            <motion.div
              className="glass-panel p-3 text-center h-100"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <kpi.icon size={28} style={{ color: kpi.color }} className="mb-2" />
              <p className="text-muted small mb-1 text-uppercase fw-semibold" style={{ fontSize: '0.7rem' }}>{kpi.label}</p>
              <h3 className="fw-bold mb-0 font-monospace" style={{ color: kpi.color }}>{kpi.value}</h3>
            </motion.div>
          </div>
        ))}
      </div>

      <div className="dashboard-insight-grid mb-4">
        <div className="dashboard-insight-card">
          <Users size={22} />
          <span>Usuários com vieses</span>
          <strong>{usersWithTriggers}/{totalUsers}</strong>
          <small>{totalUsers ? `${((usersWithTriggers / totalUsers) * 100).toFixed(1)}% da base` : 'Sem usuarios ainda.'}</small>
        </div>
        <div className="dashboard-insight-card">
          <Brain size={22} />
          <span>Viés dominante</span>
          <strong>{topTrigger?.trigger || 'Nenhum ainda'}</strong>
          <small>{topTrigger ? `${topTrigger.ativacoes} ativacao(oes)` : 'Sem gatilhos registrados.'}</small>
        </div>
        <div className="dashboard-insight-card">
          <Gamepad2 size={22} />
          <span>Jogo dominante</span>
          <strong>{topGame?.game || 'Nenhum ainda'}</strong>
          <small>{topGame ? `${topGame.apostas} aposta(s)` : 'Sem apostas registradas.'}</small>
        </div>
        <div className="dashboard-insight-card">
          <TrendingUp size={22} />
          <span>Média por usuário</span>
          <strong>{avgBetsPerUser.toFixed(1)}</strong>
          <small>Apostas registradas por usuário.</small>
        </div>
      </div>

      {/* Charts Row */}
      <div className="row g-3 mb-4">
        {/* Pizza: Positivos vs Negativos */}
        <div className="col-12 col-md-4">
          <div className="glass-panel p-4 h-100">
            <h5 className="fw-bold mb-3">Saldo dos Usuários</h5>
            {totalUsers > 0 ? (
              <div style={{ height: 250 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={80} label>
                      {pieData.map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid #333', borderRadius: 8, color: '#fff' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-muted text-center py-5">Nenhum usuário registrado</p>
            )}
          </div>
        </div>

        {/* Barras: Jogos mais jogados */}
        <div className="col-12 col-md-4">
          <div className="glass-panel p-4 h-100">
            <h5 className="fw-bold mb-3">Jogos Mais Populares</h5>
            {gameBarData.length > 0 ? (
              <div style={{ height: 250 }}>
                <ResponsiveContainer>
                  <BarChart data={gameBarData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                    <XAxis type="number" stroke="#555" tick={{ fill: '#888', fontSize: 11 }} />
                    <YAxis dataKey="game" type="category" stroke="#555" tick={{ fill: '#ccc', fontSize: 11 }} width={90} />
                    <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid #333', borderRadius: 8, color: '#fff' }} />
                    <Bar dataKey="apostas" fill="#6366f1" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-muted text-center py-5">Nenhuma aposta registrada</p>
            )}
          </div>
        </div>

        {/* Barras: Gatilhos mais ativados */}
        <div className="col-12 col-md-4">
          <div className="glass-panel p-4 h-100">
            <h5 className="fw-bold mb-3">Vieses Mais Ativados</h5>
            {triggerBarData.length > 0 ? (
              <div style={{ height: 250 }}>
                <ResponsiveContainer>
                  <BarChart data={triggerBarData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                    <XAxis type="number" stroke="#555" tick={{ fill: '#888', fontSize: 11 }} />
                    <YAxis dataKey="trigger" type="category" stroke="#555" tick={{ fill: '#ccc', fontSize: 10 }} width={140} />
                    <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid #333', borderRadius: 8, color: '#fff' }} />
                    <Bar dataKey="ativacoes" fill="#a855f7" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-muted text-center py-5">Nenhum gatilho ativado</p>
            )}
          </div>
        </div>
      </div>

      {/* Tabela de Usuários */}
      <div className="glass-panel p-4">
        <h4 className="fw-bold mb-4">👥 Todos os Usuários</h4>
        <div className="table-responsive">
          <table className="table table-dark table-hover table-borderless align-middle mb-0">
            <thead>
              <tr className="border-bottom border-secondary text-muted text-uppercase small">
                <th>Usuário</th>
                <th className="text-end">Saldo Atual</th>
                <th className="text-end">P&L</th>
                <th className="text-end">Jogadas</th>
                <th className="text-end">Gatilhos</th>
                <th className="text-center">Ações</th>
              </tr>
            </thead>
            <tbody>
              {allUsers.map(user => {
                const userBets = getUserBets(user.id);
                const userTriggers = getUserTriggers(user.id);
                const pnl = userBets.reduce((acc, b) => acc + Number(b.pnl || 0), 0);
                const isExpanded = expandedUser === user.id;

                return (
                  <React.Fragment key={user.id}>
                    <tr
                      className="cursor-pointer"
                      onClick={() => setExpandedUser(isExpanded ? null : user.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td className="fw-bold">
                        {isExpanded ? <ChevronUp size={16} className="me-2" /> : <ChevronDown size={16} className="me-2" />}
                        {user.username}
                      </td>
                      <td className="text-end font-monospace fw-bold text-warning">
                        R$ {Number(user.balance).toFixed(2)}
                      </td>
                      <td className={`text-end font-monospace fw-bold ${pnl >= 0 ? 'text-neon-green' : 'text-neon-red'}`}>
                        {pnl >= 0 ? '+' : ''}R$ {pnl.toFixed(2)}
                      </td>
                      <td className="text-end text-info">{userBets.length}</td>
                      <td className="text-end" style={{ color: '#a855f7' }}>{userTriggers.length}</td>
                      <td className="text-center">
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={(e) => { e.stopPropagation(); handleResetUser(user.id, user.username); }}
                          title="Resetar saldo e histórico"
                        >
                          <RotateCcw size={14} className="me-1" /> Reset
                        </button>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr>
                        <td colSpan="6" className="p-0">
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="p-4"
                            style={{ background: 'rgba(0,0,0,0.3)' }}
                          >
                            <div className="row g-3">
                              {/* Stats por jogo */}
                              <div className="col-12 col-md-6">
                                <h6 className="fw-bold text-muted mb-2">Apostas por Jogo</h6>
                                {Object.entries(GAME_LABELS).map(([key, label]) => {
                                  const gameBets = userBets.filter(b => b.game_type === key);
                                  if (gameBets.length === 0) return null;
                                  const totalPnl = gameBets.reduce((s, b) => s + Number(b.pnl), 0);
                                  return (
                                    <div key={key} className="d-flex justify-content-between mb-1 small">
                                      <span>{label}</span>
                                      <span>
                                        <span className="text-muted me-3">{gameBets.length} jogadas</span>
                                        <span className={totalPnl >= 0 ? 'text-neon-green' : 'text-neon-red'}>
                                          {totalPnl >= 0 ? '+' : ''}R$ {totalPnl.toFixed(2)}
                                        </span>
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                              {/* Gatilhos ativados */}
                              <div className="col-12 col-md-6">
                                <h6 className="fw-bold text-muted mb-2">Vieses Psicológicos Ativados</h6>
                                {userTriggers.length === 0 ? (
                                  <p className="small text-muted">Nenhum gatilho ativado ainda</p>
                                ) : (
                                  userTriggers.slice(0, 10).map((t, i) => (
                                    <div key={i} className="small mb-1">
                                      <span style={{ color: '#a855f7' }}>{getTriggerLabel(t.trigger_type)}</span>
                                      <span className="text-muted ms-2">({GAME_LABELS[t.game_type] || t.game_type})</span>
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>
                          </motion.div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {allUsers.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-5">
                    Nenhum usuário cadastrado ainda.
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

export default AdminDashboard;
