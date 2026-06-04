import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, LogIn, Eye, EyeOff } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';

const AdminLoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const adminLogin = useAuthStore(s => s.adminLogin);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminLogin(username, password);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page auth-page-admin">
      <motion.div
        className="auth-card auth-card-admin"
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <div className="auth-logo">
          <Shield size={48} className="text-gold" />
          <h1 className="auth-title" style={{ color: '#ffd700' }}>Painel Admin</h1>
          <p className="auth-subtitle">Acesso restrito ao administrador</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="auth-error"
            >
              {error}
            </motion.div>
          )}

          <div className="auth-field">
            <label htmlFor="admin-username">Usuário Admin</label>
            <input
              id="admin-username"
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Usuário do administrador"
              required
              autoFocus
              autoComplete="username"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="admin-password">Senha Admin</label>
            <div className="auth-password-wrapper">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Senha do administrador"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="auth-eye-btn"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-submit-btn auth-submit-admin" disabled={loading}>
            {loading ? (
              <span className="auth-spinner" />
            ) : (
              <>
                <LogIn size={20} />
                Entrar como Admin
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          <Link to="/login" className="auth-link">← Voltar ao login normal</Link>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLoginPage;
