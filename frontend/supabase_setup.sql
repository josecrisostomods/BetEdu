-- ============================================================
-- BetEdu — Supabase Database Setup
-- Execute este SQL no SQL Editor do Supabase Dashboard
-- ============================================================

-- 1. profiles: dados de cada usuário
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username VARCHAR(100) UNIQUE NOT NULL,
  role VARCHAR(20) DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
  balance DECIMAL(15,2) DEFAULT 1000.00,
  initial_balance DECIMAL(15,2) DEFAULT 1000.00,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. bets_history: cada aposta feita
CREATE TABLE IF NOT EXISTS bets_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  game_type VARCHAR(50) NOT NULL,
  bet_amount DECIMAL(15,2) NOT NULL,
  result VARCHAR(20) NOT NULL CHECK (result IN ('WIN', 'LOSS', 'DRAW')),
  multiplier DECIMAL(10,2) DEFAULT 1.00,
  pnl DECIMAL(15,2) NOT NULL,
  balance_after DECIMAL(15,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. triggers_log: vieses psicológicos ativados
CREATE TABLE IF NOT EXISTS triggers_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  trigger_type VARCHAR(100) NOT NULL,
  game_type VARCHAR(50) NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. balance_history: snapshots do saldo (para gráfico)
CREATE TABLE IF NOT EXISTS balance_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  balance DECIMAL(15,2) NOT NULL,
  game_type VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_bets_user ON bets_history(user_id);
CREATE INDEX IF NOT EXISTS idx_bets_game ON bets_history(game_type);
CREATE INDEX IF NOT EXISTS idx_triggers_user ON triggers_log(user_id);
CREATE INDEX IF NOT EXISTS idx_balance_hist_user ON balance_history(user_id);

-- ============================================================
-- Função auxiliar para checar admin sem recursão de RLS
-- ============================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bets_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE triggers_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE balance_history ENABLE ROW LEVEL SECURITY;

-- ─── profiles ───
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admin can view all profiles"
  ON profiles FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admin can update all profiles"
  ON profiles FOR UPDATE
  USING (public.is_admin());

-- ─── bets_history ───
CREATE POLICY "Users see own bets"
  ON bets_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own bets"
  ON bets_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Permite ao usuário atualizar suas próprias apostas (LOSS → WIN no recordWin)
CREATE POLICY "Users update own bets"
  ON bets_history FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Admin sees all bets"
  ON bets_history FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admin deletes bets"
  ON bets_history FOR DELETE
  USING (public.is_admin());

-- ─── triggers_log ───
CREATE POLICY "Users see own triggers"
  ON triggers_log FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own triggers"
  ON triggers_log FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin sees all triggers"
  ON triggers_log FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admin deletes triggers"
  ON triggers_log FOR DELETE
  USING (public.is_admin());

-- ─── balance_history ───
CREATE POLICY "Users see own balance history"
  ON balance_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own balance history"
  ON balance_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin sees all balance history"
  ON balance_history FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admin deletes balance history"
  ON balance_history FOR DELETE
  USING (public.is_admin());

-- Admin pode inserir em balance_history (após reset)
CREATE POLICY "Admin inserts balance history"
  ON balance_history FOR INSERT
  WITH CHECK (public.is_admin());

-- ============================================================
-- Trigger: cria profile automaticamente ao registrar
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, role, balance, initial_balance)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'role', 'USER'),
    1000.00,
    1000.00
  );
  
  -- Insere ponto inicial no balance_history
  INSERT INTO public.balance_history (user_id, balance, game_type)
  VALUES (NEW.id, 1000.00, 'INITIAL');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Remove trigger existente se houver
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Cria trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
