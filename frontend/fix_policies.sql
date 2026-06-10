-- ============================================================
-- SCRIPT RÁPIDO: corrige políticas do admin e adiciona UPDATE
-- em bets_history para o usuário.
-- Cole no SQL Editor do Supabase.
-- ============================================================

-- Remove políticas antigas do admin
DROP POLICY IF EXISTS "Admin can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admin can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Admin sees all bets" ON bets_history;
DROP POLICY IF EXISTS "Admin deletes bets" ON bets_history;
DROP POLICY IF EXISTS "Admin sees all triggers" ON triggers_log;
DROP POLICY IF EXISTS "Admin deletes triggers" ON triggers_log;
DROP POLICY IF EXISTS "Admin sees all balance history" ON balance_history;
DROP POLICY IF EXISTS "Admin deletes balance history" ON balance_history;
DROP POLICY IF EXISTS "Admin inserts balance history" ON balance_history;

-- Adiciona UPDATE para usuário em bets_history (se não existir)
DROP POLICY IF EXISTS "Users update own bets" ON bets_history;
CREATE POLICY "Users update own bets"
  ON bets_history FOR UPDATE
  USING (auth.uid() = user_id);

-- Função SECURITY DEFINER para checar admin sem recursão
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recria políticas do admin (SELECT + UPDATE + DELETE)
CREATE POLICY "Admin can view all profiles" ON profiles FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin can update all profiles" ON profiles FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admin sees all bets" ON bets_history FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin deletes bets" ON bets_history FOR DELETE USING (public.is_admin());

CREATE POLICY "Admin sees all triggers" ON triggers_log FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin deletes triggers" ON triggers_log FOR DELETE USING (public.is_admin());

CREATE POLICY "Admin sees all balance history" ON balance_history FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin deletes balance history" ON balance_history FOR DELETE USING (public.is_admin());
CREATE POLICY "Admin inserts balance history" ON balance_history FOR INSERT WITH CHECK (public.is_admin());
