CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. users: Dados básicos do usuário
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. wallets: Saldo educacional do usuário
CREATE TABLE wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    balance DECIMAL(15, 2) NOT NULL DEFAULT 1000.00, -- Saldo inicial fictício
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. game_sessions: Rastreamento de tempo logado/jogado (perda de noção de tempo)
CREATE TABLE game_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    game_type VARCHAR(50) NOT NULL, -- Ex: 'ROULETTE', 'SLOTS', 'CRASH', 'SPORTS', 'BLACKJACK'
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP WITH TIME ZONE,
    duration_seconds INTEGER GENERATED ALWAYS AS (EXTRACT(EPOCH FROM (ended_at - started_at))) STORED
);

-- 4. bets_history: Histórico de apostas e resultados
CREATE TABLE bets_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_id UUID REFERENCES game_sessions(id) ON DELETE SET NULL,
    game_type VARCHAR(50) NOT NULL,
    bet_amount DECIMAL(15, 2) NOT NULL CHECK (bet_amount > 0),
    multiplier DECIMAL(10, 2) NOT NULL, -- Odd ou multiplicador alcançado
    result VARCHAR(20) NOT NULL CHECK (result IN ('WIN', 'LOSS')),
    balance_after DECIMAL(15, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. psychological_triggers: Registro dos vieses ativados
CREATE TABLE psychological_triggers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    bet_id UUID REFERENCES bets_history(id) ON DELETE CASCADE,
    game_type VARCHAR(50) NOT NULL,
    trigger_type VARCHAR(100) NOT NULL, -- Ex: 'GAMBLERS_FALLACY', 'NEAR_MISS', 'FOMO', 'ILLUSION_OF_CONTROL'
    description TEXT, -- O que aconteceu para ativar (ex: 'Apostou 3x no vermelho e perdeu')
    triggered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_bets_user_id ON bets_history(user_id);
CREATE INDEX idx_triggers_user_id ON psychological_triggers(user_id);
