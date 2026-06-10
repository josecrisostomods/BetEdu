import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Gamepad2, Coins, LayoutDashboard, Rocket, CircleDashed,
  Goal, Activity, Trophy, User, LogOut, Shield
} from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';

import useAuthStore from './store/useAuthStore';
import useWalletStore from './store/useWalletStore';
import { PrivateRoute, AdminRoute } from './components/common/PrivateRoute';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminLoginPage from './pages/AdminLoginPage';

const UserDashboard = lazy(() => import('./components/layout/UserDashboard'));
const CrashGame = lazy(() => import('./components/games/CrashGame'));
const RouletteGame = lazy(() => import('./components/games/RouletteGame'));
const SlotsGame = lazy(() => import('./components/games/SlotsGame'));
const TigerFortuneGame = lazy(() => import('./components/games/TigerFortuneGame'));
const SportsGame = lazy(() => import('./components/games/SportsGame'));
const BlackjackGame = lazy(() => import('./components/games/BlackjackGame'));

const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));

import { useGlobalBiases } from './hooks/useGlobalBiases';

// ─── Sidebar ───
const Sidebar = ({ isOpen, setIsOpen }) => {
  const location = useLocation();
  const isAdmin = useAuthStore(s => s.isAdmin);

  const links = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/crash', label: 'Crash (Foguetinho)', icon: Rocket },
    { path: '/roulette', label: 'Roleta', icon: CircleDashed },
    { path: '/slots', label: 'Slots', icon: Goal },
    { path: '/tiger-fortune', label: 'Tiger Fortune', icon: Coins },
    { path: '/sports', label: 'Esportes', icon: Activity },
    { path: '/blackjack', label: 'Blackjack', icon: Trophy },
    { path: '/profile', label: 'Meu Perfil', icon: User },
  ];

  if (isAdmin) {
    links.push({ path: '/admin', label: 'Painel Admin', icon: Shield });
  }

  return (
    <>
      {isOpen && (
        <div className="sidebar-overlay d-md-none" onClick={() => setIsOpen(false)} />
      )}
      <div className={`sidebar shadow-lg ${isOpen ? 'open' : ''}`}>
        <div className="p-4 d-flex align-items-center gap-2 mb-2">
          <Gamepad2 size={32} className="text-neon-green" />
          <h3 className="m-0 fw-bold text-white">BetEdu</h3>
        </div>
        <div className="sidebar-section-label">JOGOS</div>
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

// ─── Header Bar ───
const HeaderBar = ({ toggleSidebar }) => {
  const { balance, lastChange } = useWalletStore();
  const { profile, logout, isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const [pulseClass, setPulseClass] = useState('');

  useEffect(() => {
    if (lastChange === 0) return;
    const pulseTimer = setTimeout(() => {
      setPulseClass(lastChange > 0 ? 'pulse-win' : 'pulse-loss');
    }, 0);

    if (lastChange > 0) {
      toast.success(`Ganhou R$ ${lastChange.toFixed(2)}`, {
        style: { background: '#1a1d27', color: '#00ff64', border: '1px solid #00ff64' },
      });
    } else {
      toast.error(`Apostou R$ ${Math.abs(lastChange).toFixed(2)}`, {
        style: { background: '#1a1d27', color: '#ff3232', border: '1px solid #ff3232' },
      });
    }

    const clearTimer = setTimeout(() => setPulseClass(''), 1000);
    return () => {
      clearTimeout(pulseTimer);
      clearTimeout(clearTimer);
    };
  }, [balance, lastChange]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="topbar shadow-sm">
      <button className="mobile-menu-btn" onClick={toggleSidebar} aria-label="Abrir Menu">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div className="d-flex align-items-center gap-3 ms-auto">
        <div className={`wallet-badge ${pulseClass}`}>
          <Coins className="text-warning" size={22} />
          <span className="fw-bold fs-6 font-monospace" translate="no">R$ {balance.toFixed(2)}</span>
        </div>

        <div className="d-flex align-items-center gap-2">
          <Link to="/profile" className="user-badge" title="Meu Perfil">
            <User size={18} />
            <span className="d-none d-md-inline">{profile?.username || 'Usuário'}</span>
            {isAdmin && <span className="admin-tag">ADMIN</span>}
          </Link>
          <button className="logout-btn" onClick={handleLogout} title="Sair">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Page Transition ───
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

// ─── App Layout (autenticado) ───
const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { globalIntervention, closeIntervention } = useGlobalBiases();

  return (
    <div className="d-flex text-white">
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      <div className="main-content flex-grow-1">
        <HeaderBar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <div className="container-fluid app-content">
          <Routes>
            <Route path="/" element={<PageTransition><UserDashboard /></PageTransition>} />
            <Route path="/crash" element={<PageTransition><CrashGame /></PageTransition>} />
            <Route path="/roulette" element={<PageTransition><RouletteGame /></PageTransition>} />
            <Route path="/slots" element={<PageTransition><SlotsGame /></PageTransition>} />
            <Route path="/tiger-fortune" element={<PageTransition><TigerFortuneGame /></PageTransition>} />
            <Route path="/sports" element={<PageTransition><SportsGame /></PageTransition>} />
            <Route path="/blackjack" element={<PageTransition><BlackjackGame /></PageTransition>} />
            <Route path="/profile" element={<PageTransition><ProfilePage /></PageTransition>} />
            <Route path="/admin" element={<AdminRoute><PageTransition><AdminDashboard /></PageTransition></AdminRoute>} />
          </Routes>
        </div>
      </div>

      {/* Global Biases Modal */}
      {globalIntervention && (
        <div className="modal-overlay" style={{ zIndex: 9999 }}>
          <div className="edu-alert">
            <div className="edu-alert-title warning">{globalIntervention.title}</div>
            <div className="edu-alert-body">{globalIntervention.description}</div>
            {globalIntervention.counter && (
              <div className="edu-alert-body small fw-bold">{globalIntervention.counter}</div>
            )}
            <button className="edu-alert-btn warning" onClick={closeIntervention}>
              Entendi a lição
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── App Root ───
function App() {
  const { initialize, isLoggedIn, loading } = useAuthStore();
  const loadUserData = useWalletStore(s => s.loadUserData);
  const currentUser = useAuthStore(s => s.currentUser);

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Carrega dados do usuário quando loga
  useEffect(() => {
    if (isLoggedIn && currentUser?.id) {
      loadUserData(currentUser.id);
    }
  }, [isLoggedIn, currentUser?.id, loadUserData]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh', background: '#0a0c10' }}>
        <div className="text-center">
          <Gamepad2 size={48} className="text-neon-green mb-3" />
          <div className="auth-spinner mx-auto" style={{ width: 32, height: 32 }} />
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Suspense fallback={<div className="d-flex justify-content-center align-items-center" style={{height: '100vh', background: 'var(--bg-dark)'}}><span className="auth-spinner" style={{width: 48, height: 48}}></span></div>}>
        <Routes>
          {/* Rotas públicas */}
          <Route path="/login" element={isLoggedIn ? <Navigate to="/" replace /> : <LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/admin-login" element={<AdminLoginPage />} />

          {/* Rotas protegidas */}
          <Route path="/*" element={
            <PrivateRoute>
              <AppLayout />
            </PrivateRoute>
          } />
        </Routes>
      </Suspense>
      <Toaster position="bottom-right" />
    </Router>
  );
}

export default App;
