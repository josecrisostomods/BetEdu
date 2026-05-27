import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { motion } from 'framer-motion';
import { Gamepad2, Coins, LayoutDashboard, Settings, Rocket, CircleDashed, Goal, Activity, Trophy } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';

import useWalletStore from './store/useWalletStore';
import UserDashboard from './components/UserDashboard';
import CrashGame from './components/CrashGame';
import RouletteGame from './components/RouletteGame';
import SlotsGame from './components/SlotsGame';
import SportsGame from './components/SportsGame';
import BlackjackGame from './components/BlackjackGame';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const location = useLocation();

  const links = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/crash', label: 'Crash (Foguetinho)', icon: Rocket },
    { path: '/roulette', label: 'Roleta', icon: CircleDashed },
    { path: '/slots', label: 'Slots', icon: Goal },
    { path: '/sports', label: 'Esportes', icon: Activity },
    { path: '/blackjack', label: 'Blackjack', icon: Trophy },
  ];

  return (
    <>
      {isOpen && (
        <div className="sidebar-overlay d-md-none" onClick={() => setIsOpen(false)}></div>
      )}
      <div className={`sidebar shadow-lg ${isOpen ? 'open' : ''}`}>
        <div className="p-4 d-flex align-items-center gap-2 mb-4">
          <Gamepad2 size={32} className="text-neon-green" />
          <h3 className="m-0 fw-bold text-white">TruthBet</h3>
        </div>
        <div className="flex-grow-1 overflow-auto">
          {links.map((link) => (
            <Link 
              key={link.path}
              to={link.path} 
              className={`sidebar-link ${location.pathname === link.path ? 'active' : ''}`}
              onClick={() => setIsOpen(false)}
            >
              <link.icon size={20} className="me-3" />
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
};

const HeaderBar = ({ toggleSidebar }) => {
  const { balance, lastChange, setExactBalance } = useWalletStore();

  const [pulseClass, setPulseClass] = useState('');
  const [showGodMode, setShowGodMode] = useState(false);
  const [newBalanceInput, setNewBalanceInput] = useState(balance);

  // Sincroniza o input do God Mode sempre que o saldo real mudar
  useEffect(() => {
    setNewBalanceInput(balance);
  }, [balance]);

  // Efeito Pulse quando o saldo muda
  useEffect(() => {
    if (lastChange === 0) return;
    setPulseClass(lastChange > 0 ? 'pulse-win' : 'pulse-loss');
    
    // Toast Notification Global
    if (lastChange > 0) {
      toast.success(`Ganhou R$ ${lastChange.toFixed(2)}`, { style: { background: '#1a1d27', color: '#00ff64', border: '1px solid #00ff64' }});
    } else {
      toast.error(`Apostou R$ ${Math.abs(lastChange).toFixed(2)}`, { style: { background: '#1a1d27', color: '#ff3232', border: '1px solid #ff3232' }});
    }

    const timer = setTimeout(() => setPulseClass(''), 1000);
    return () => clearTimeout(timer);
  }, [balance, lastChange]);

  const handleGodModeSave = () => {
    setExactBalance(Number(newBalanceInput));
    setShowGodMode(false);
    toast('Caixa Injetado (God Mode)', { icon: '⚙️', style: { background: '#1a1d27', color: '#ffcc00' } });
  };

  return (
    <>
      <div className="topbar shadow-sm">
        <button className="mobile-menu-btn" onClick={toggleSidebar} aria-label="Abrir Menu">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
        <div className={`wallet-badge ${pulseClass} ms-auto`}>
          <Coins className="text-warning" size={24} />
          <span className="fw-bold fs-5 font-monospace" translate="no">R$ {balance.toFixed(2)}</span>
          <button className="god-mode-btn ms-2" onClick={() => setShowGodMode(true)} title="Modo Educacional (Editar Saldo)">
            <Settings size={18} />
          </button>
        </div>
      </div>

      {/* God Mode Modal */}
      {showGodMode && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.8)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">⚙️ Editar Banca (God Mode)</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowGodMode(false)}></button>
              </div>
              <div className="modal-body">
                <p className="text-muted small mb-3">Defina um novo saldo manualmente para fins educacionais. Isso criará um log de injeção sem afetar os gráficos de P&L operacionais.</p>
                <input 
                  type="number" 
                  className="form-control bg-dark text-white border-secondary" 
                  value={newBalanceInput} 
                  onChange={e => setNewBalanceInput(e.target.value)}
                />
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowGodMode(false)}>Cancelar</button>
                <button className="btn bg-neon-green fw-bold text-dark" onClick={handleGodModeSave}>Injetar Fundos</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.3 }}
    className="h-100"
  >
    {children}
  </motion.div>
);

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <Router>
      <div className="d-flex text-white">
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
        <div className="main-content flex-grow-1">
          <HeaderBar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
          <div className="container-fluid p-4">
            <Routes>
              <Route path="/" element={<PageTransition><UserDashboard /></PageTransition>} />
              <Route path="/crash" element={<PageTransition><CrashGame /></PageTransition>} />
              <Route path="/roulette" element={<PageTransition><RouletteGame /></PageTransition>} />
              <Route path="/slots" element={<PageTransition><SlotsGame /></PageTransition>} />
              <Route path="/sports" element={<PageTransition><SportsGame /></PageTransition>} />
              <Route path="/blackjack" element={<PageTransition><BlackjackGame /></PageTransition>} />
            </Routes>
          </div>
        </div>
      </div>
      <Toaster position="bottom-right" />
    </Router>
  );
}

export default App;
