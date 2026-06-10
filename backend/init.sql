CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- BetEdu — Schema do Banco de Dados (Docker / PostgreSQL local)
--
-- Este schema está alinhado com o supabase_setup.sql do frontend.
-- As mesmas tabelas e colunas são usadas em ambos os ambientes.
-- ============================================================

-- 1. profiles: Dados do usuário (equivale ao auth.users do Supabase)
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(100) UNIQUE NOT NULL,
    role VARCHAR(20) DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
    balance DECIMAL(15, 2) NOT NULL DEFAULT 1000.00,
    initial_balance DECIMAL(15, 2) NOT NULL DEFAULT 1000.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. bets_history: Histórico de apostas e resultados
CREATE TABLE bets_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    game_type VARCHAR(50) NOT NULL,
    bet_amount DECIMAL(15, 2) NOT NULL CHECK (bet_amount > 0),
    result VARCHAR(20) NOT NULL CHECK (result IN ('WIN', 'LOSS', 'DRAW')),
    multiplier DECIMAL(10, 2) NOT NULL DEFAULT 1.00,
    pnl DECIMAL(15, 2) NOT NULL,
    balance_after DECIMAL(15, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. triggers_log: Registro dos vieses psicológicos ativados
CREATE TABLE triggers_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    trigger_type VARCHAR(100) NOT NULL,
    game_type VARCHAR(50) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. balance_history: Snapshots do saldo ao longo do tempo (para gráfico)
CREATE TABLE balance_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    balance DECIMAL(15, 2) NOT NULL,
    game_type VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_bets_user_id ON bets_history(user_id);
CREATE INDEX idx_bets_game_type ON bets_history(game_type);
CREATE INDEX idx_triggers_user_id ON triggers_log(user_id);
CREATE INDEX idx_balance_hist_user_id ON balance_history(user_id);
