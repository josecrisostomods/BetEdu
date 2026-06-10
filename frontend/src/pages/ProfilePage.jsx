import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { User, Wallet, Calendar, Brain, Settings, Gamepad2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useAuthStore from '../store/useAuthStore';
import useWalletStore from '../store/useWalletStore';
import useTriggerStore from '../store/useTriggerStore';
import BiasEducationPanel from '../components/BiasEducationPanel';
import { getTriggerLabel } from '../components/biasEducation';

const ProfilePage = () => {
  const profile = useAuthStore(s => s.profile);
  const refreshProfile = useAuthStore(s => s.refreshProfile);
  const { balance, balanceHistory, stats, setExactBalance } = useWalletStore();
  const { triggers, loadUserTriggers } = useTriggerStore();
  const [showGodMode, setShowGodMode] = useState(false);
  const [newBalance, setNewBalance] = useState(balance);

  useEffect(() => {
    if (profile?.id) {
      loadUserTriggers(profile.id);
    }
  }, [profile?.id, loadUserTriggers]);

  useEffect(() => {
    setNewBalance(balance);
  }, [balance]);

  const handleSaveBalance = async () => {
    const success = await setExactBalance(Number(newBalance));
    if (success) {
      setShowGodMode(false);
      toast('Saldo alterado com sucesso!', { icon: '⚙️', style: { background: '#1a1d27', color: '#ffd700' } });
      refreshProfile();
    }
  };

  // KPIs
  const allGames = Object.values(stats);
  const totalPlays = allGames.reduce((s, g) => s + g.totalPlays, 0);
  const totalWagered = allGames.reduce((s, g) => s + g.totalWagered, 0);
  const totalReturned = allGames.reduce((s, g) => s + g.totalReturned, 0);
  const globalPnl = totalReturned - totalWagered;

  const formatBRL = (n) => `R$ ${Number(n).toFixed(2)}`;

  return (
    <div className="container-fluid text-white pb-5">
      <div className="mb-4">
        <h2 className="fw-bold mb-0 text-neon-green">Meu Perfil</h2>
        <p className="text-muted">Sua trajetória completa na plataforma</p>
      </div>

      {/* Info Card */}
      <div className="glass-panel p-4 mb-4">
        <div className="row align-items-center">
          <div className="col-auto">
            <div className="rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: 64, height: 64, background: 'linear-gradient(135deg, #00ff64, #00cc50)' }}>
              <User size={32} color="#000" />
            </div>
          </div>
          <div className="col">
            <h3 className="fw-bold mb-1">{profile?.username || 'Usuário'}</h3>
            <div className="d-flex gap-4 text-muted small">
              <span><Calendar size={14} className="me-1" /> Desde {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('pt-BR') : '---'}</span>
              <span><Gamepad2 size={14} className="me-1" /> {totalPlays} jogadas</span>
            </div>
          </div>
          <div className="col-auto">
            <div className="text-end">
              <p className="text-muted small mb-1">Saldo Atual</p>
              <h2 className="fw-bold font-monospace text-warning mb-1">{formatBRL(balance)}</h2>
              <button className="btn btn-sm btn-outline-warning" onClick={() => setShowGodMode(true)}>
                <Settings size={14} className="me-1" /> Editar Saldo
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Volume Apostado', value: formatBRL(totalWagered), color: 'text-info' },
          { label: 'Total Retornado', value: formatBRL(totalReturned), color: 'text-success' },
          { label: 'P&L (Resultado)', value: formatBRL(globalPnl), color: globalPnl >= 0 ? 'text-neon-green' : 'text-neon-red' },
          { label: 'Vieses Ativados', value: triggers.length, color: 'text-purple' },
        ].map((kpi, i) => (
          <div key={i} className="col-6 col-md-3">
            <div className="glass-panel p-3 text-center h-100">
              <p className="text-muted small mb-1 text-uppercase fw-semibold">{kpi.label}</p>
              <h3 className={`fw-bold mb-0 font-monospace ${kpi.color}`}>{kpi.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Gráfico de Evolução */}
      <div className="glass-panel p-4 mb-4">
        <h4 className="fw-bold mb-1">Evolução do Saldo</h4>
        <p className="text-muted small mb-4">Sua trajetória financeira ao longo das apostas</p>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <AreaChart data={balanceHistory} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradSaldo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00ff64" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00ff64" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
              <XAxis dataKey="label" stroke="#555" tick={{ fill: '#888', fontSize: 11 }} />
              <YAxis stroke="#555" tick={{ fill: '#888', fontSize: 11 }} domain={['auto', 'auto']} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1a1d27', border: '1px solid #333', borderRadius: '8px', color: '#fff' }}
                formatter={(v) => [`R$ ${Number(v).toFixed(2)}`, 'Saldo']}
              />
              <Area type="monotone" dataKey="saldo" stroke="#00ff64" strokeWidth={2} fillOpacity={1} fill="url(#gradSaldo)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-panel p-4 mb-4">
        <BiasEducationPanel />
      </div>

      {/* Gatilhos Psicológicos */}
      <div className="glass-panel p-4">
        <h4 className="fw-bold mb-3">
          <Brain size={24} className="me-2" style={{ color: '#a855f7' }} />
          Vieses Psicológicos Ativados
        </h4>
        {triggers.length === 0 ? (
          <p className="text-muted text-center py-4">Nenhum gatilho psicológico foi ativado ainda. Jogue para ver como os vieses cognitivos se manifestam.</p>
        ) : (
          <div className="row g-2">
            {triggers.map((t, i) => (
              <div key={i} className="col-12">
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="d-flex justify-content-between align-items-center p-3 rounded"
                  style={{ background: 'rgba(168, 85, 247, 0.08)', border: '1px solid rgba(168, 85, 247, 0.2)' }}
                >
                  <div>
                    <span className="fw-bold" style={{ color: '#a855f7' }}>
                      {getTriggerLabel(t.trigger_type)}
                    </span>
                    {t.description && <p className="small text-muted mb-0 mt-1">{t.description}</p>}
                  </div>
                  <span className="text-muted small">
                    {new Date(t.created_at).toLocaleString('pt-BR')}
                  </span>
                </motion.div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* God Mode Modal */}
      {showGodMode && (
        <div className="modal show d-block god-mode-overlay">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">⚙️ Editar Saldo</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowGodMode(false)} />
              </div>
              <div className="modal-body">
                <p className="text-muted small mb-3">Defina um novo saldo manualmente. Isso não afeta o histórico de P&L.</p>
                <input
                  type="number"
                  className="form-control bg-dark text-white border-secondary"
                  value={newBalance}
                  onChange={e => setNewBalance(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleSaveBalance();
                  }}
                  autoFocus
                />
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowGodMode(false)}>Cancelar</button>
                <button className="btn bg-neon-green fw-bold text-dark" onClick={handleSaveBalance}>Salvar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


export default ProfilePage;
