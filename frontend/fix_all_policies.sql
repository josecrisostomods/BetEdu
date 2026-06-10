-- ============================================================
-- SCRIPT CORRETIVO COMPLETO PARA POLÍTICAS DE SEGURANÇA (RLS)
-- Cole este SQL inteiro no SQL Editor do Supabase Dashboard.
-- Ele remove todas as políticas e recria do zero.
-- ============================================================

-- 1. Remove TODAS as políticas existentes (evita erro de duplicação)

-- profiles
DROP POLICY IF EXISTS "Admin can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admin can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- bets_history
DROP POLICY IF EXISTS "Admin sees all bets" ON bets_history;
DROP POLICY IF EXISTS "Admin deletes bets" ON bets_history;
DROP POLICY IF EXISTS "Users see own bets" ON bets_history;
DROP POLICY IF EXISTS "Users insert own bets" ON bets_history;
DROP POLICY IF EXISTS "Users update own bets" ON bets_history;

-- triggers_log
DROP POLICY IF EXISTS "Admin sees all triggers" ON triggers_log;
DROP POLICY IF EXISTS "Admin deletes triggers" ON triggers_log;
DROP POLICY IF EXISTS "Users see own triggers" ON triggers_log;
DROP POLICY IF EXISTS "Users insert own triggers" ON triggers_log;

-- balance_history
DROP POLICY IF EXISTS "Admin sees all balance history" ON balance_history;
DROP POLICY IF EXISTS "Admin deletes balance history" ON balance_history;
DROP POLICY IF EXISTS "Admin inserts balance history" ON balance_history;
DROP POLICY IF EXISTS "Users see own balance history" ON balance_history;
DROP POLICY IF EXISTS "Users insert own balance history" ON balance_history;

-- 2. Função SECURITY DEFINER para checar admin sem recursão de RLS
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Políticas de USUÁRIO

-- profiles
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- bets_history
CREATE POLICY "Users see own bets" ON bets_history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own bets" ON bets_history FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own bets" ON bets_history FOR UPDATE USING (auth.uid() = user_id);

-- triggers_log
CREATE POLICY "Users see own triggers" ON triggers_log FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own triggers" ON triggers_log FOR INSERT WITH CHECK (auth.uid() = user_id);

-- balance_history
CREATE POLICY "Users see own balance history" ON balance_history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own balance history" ON balance_history FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 4. Políticas de ADMIN (usando função segura)

-- profiles: ver e atualizar qualquer perfil
CREATE POLICY "Admin can view all profiles" ON profiles FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin can update all profiles" ON profiles FOR UPDATE USING (public.is_admin());

-- bets_history: ver e deletar (reset de usuário)
CREATE POLICY "Admin sees all bets" ON bets_history FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin deletes bets" ON bets_history FOR DELETE USING (public.is_admin());

-- triggers_log: ver e deletar (reset de usuário)
CREATE POLICY "Admin sees all triggers" ON triggers_log FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin deletes triggers" ON triggers_log FOR DELETE USING (public.is_admin());

-- balance_history: ver, deletar e inserir (reset recria ponto inicial)
CREATE POLICY "Admin sees all balance history" ON balance_history FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin deletes balance history" ON balance_history FOR DELETE USING (public.is_admin());
CREATE POLICY "Admin inserts balance history" ON balance_history FOR INSERT WITH CHECK (public.is_admin());
