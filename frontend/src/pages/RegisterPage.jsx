import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Gamepad2, UserPlus, Eye, EyeOff } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';

const RegisterPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const register = useAuthStore(s => s.register);

  const bgDots = useMemo(() => Array.from({ length: 20 }).map((_, i) => ({
    id: i,
    duration: 3 + Math.random() * 4,
    delay: Math.random() * 3,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    width: `${4 + Math.random() * 8}px`,
    height: `${4 + Math.random() * 8}px`,
  })), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }

    setLoading(true);
    try {
      await register(username, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <div className="auth-logo">
          <Gamepad2 size={48} className="text-neon-green" />
          <h1 className="auth-title">Criar Conta</h1>
          <p className="auth-subtitle">Comece com R$ 1.000,00 de saldo educacional</p>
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
            <label htmlFor="reg-username">Nome de Usuário</label>
            <input
              id="reg-username"
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Escolha um nome de usuário"
              required
              autoFocus
              minLength={3}
              autoComplete="username"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="reg-password">Senha</label>
            <div className="auth-password-wrapper">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                required
                minLength={6}
                autoComplete="new-password"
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

          <div className="auth-field">
            <label htmlFor="reg-confirm">Confirmar Senha</label>
            <input
              id="reg-confirm"
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Repita sua senha"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? (
              <span className="auth-spinner" />
            ) : (
              <>
                <UserPlus size={20} />
                Criar Conta
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Já tem conta?{' '}
            <Link to="/login" className="auth-link">Fazer login</Link>
          </p>
        </div>
      </motion.div>

      <div className="auth-bg-dots">
        {bgDots.map((dot) => (
          <motion.div
            key={dot.id}
            className="auth-bg-dot"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.1, 0.3, 0.1], y: [0, -20, 0] }}
            transition={{ duration: dot.duration, repeat: Infinity, delay: dot.delay }}
            style={{
              left: dot.left,
              top: dot.top,
              width: dot.width,
              height: dot.height,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default RegisterPage;
