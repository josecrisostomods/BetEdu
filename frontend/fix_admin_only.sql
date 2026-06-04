-- ============================================================
-- SCRIPT MÍNIMO E DEFINITIVO PARA CORRIGIR O ADMIN
-- (Basta copiar este texto inteiro e rodar no Supabase)
-- ============================================================

-- 1. Removemos as políticas do admin (se existirem)
DROP POLICY IF EXISTS "Admin can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admin can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Admin sees all bets" ON bets_history;
DROP POLICY IF EXISTS "Admin sees all triggers" ON triggers_log;
DROP POLICY IF EXISTS "Admin sees all balance history" ON balance_history;

-- 2. Criamos a função especial que verifica se é admin 
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role = 'ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Recriamos APENAS as Políticas dos ADMINS usando a função segura
CREATE POLICY "Admin can view all profiles" ON profiles FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin can update all profiles" ON profiles FOR UPDATE USING (public.is_admin());
CREATE POLICY "Admin sees all bets" ON bets_history FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin sees all triggers" ON triggers_log FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin sees all balance history" ON balance_history FOR SELECT USING (public.is_admin());
