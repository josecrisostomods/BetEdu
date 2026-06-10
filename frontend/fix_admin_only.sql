-- ============================================================
-- SCRIPT MÍNIMO PARA CORRIGIR APENAS AS POLÍTICAS DO ADMIN
-- (Basta copiar este texto inteiro e rodar no Supabase)
-- Use se as políticas de usuário já estão funcionando.
-- ============================================================

-- 1. Remove as políticas do admin (se existirem)
DROP POLICY IF EXISTS "Admin can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admin can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Admin sees all bets" ON bets_history;
DROP POLICY IF EXISTS "Admin deletes bets" ON bets_history;
DROP POLICY IF EXISTS "Admin sees all triggers" ON triggers_log;
DROP POLICY IF EXISTS "Admin deletes triggers" ON triggers_log;
DROP POLICY IF EXISTS "Admin sees all balance history" ON balance_history;
DROP POLICY IF EXISTS "Admin deletes balance history" ON balance_history;
DROP POLICY IF EXISTS "Admin inserts balance history" ON balance_history;

-- 2. Remove e recria a policy de UPDATE do usuário em bets_history
DROP POLICY IF EXISTS "Users update own bets" ON bets_history;
CREATE POLICY "Users update own bets" ON bets_history FOR UPDATE USING (auth.uid() = user_id);

-- 3. Função SECURITY DEFINER para checar admin sem recursão
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Políticas do ADMIN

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
