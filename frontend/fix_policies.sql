-- Remove as políticas recursivas problemáticas
DROP POLICY IF EXISTS "Admin can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admin can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Admin sees all bets" ON bets_history;
DROP POLICY IF EXISTS "Admin sees all triggers" ON triggers_log;
DROP POLICY IF EXISTS "Admin sees all balance history" ON balance_history;

-- Cria uma função SECURITY DEFINER para checar se é admin sem causar recursão
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role = 'ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recria as políticas usando a função
CREATE POLICY "Admin can view all profiles"
  ON profiles FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admin can update all profiles"
  ON profiles FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admin sees all bets"
  ON bets_history FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admin sees all triggers"
  ON triggers_log FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admin sees all balance history"
  ON balance_history FOR SELECT
  USING (public.is_admin());
