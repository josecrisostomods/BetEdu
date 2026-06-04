-- ============================================================
-- SCRIPT CORRETIVO PARA POLÍTICAS DE SEGURANÇA (RLS)
-- ============================================================

-- 1. Removemos as políticas problemáticas que causam o loop infinito
DROP POLICY IF EXISTS "Admin can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admin can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Admin sees all bets" ON bets_history;
DROP POLICY IF EXISTS "Admin sees all triggers" ON triggers_log;
DROP POLICY IF EXISTS "Admin sees all balance history" ON balance_history;

-- (Removemos temporariamente as de usuário caso você tenha erro de duplicação)
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users see own bets" ON bets_history;
DROP POLICY IF EXISTS "Users insert own bets" ON bets_history;
DROP POLICY IF EXISTS "Users see own triggers" ON triggers_log;
DROP POLICY IF EXISTS "Users insert own triggers" ON triggers_log;
DROP POLICY IF EXISTS "Users see own balance history" ON balance_history;
DROP POLICY IF EXISTS "Users insert own balance history" ON balance_history;

-- 2. Criamos a função especial que verifica se é admin (sem causar loop)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role = 'ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Recriamos as Políticas dos USUÁRIOS
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users see own bets" ON bets_history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own bets" ON bets_history FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users see own triggers" ON triggers_log FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own triggers" ON triggers_log FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users see own balance history" ON balance_history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own balance history" ON balance_history FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 4. Recriamos as Políticas dos ADMINS usando a função segura
CREATE POLICY "Admin can view all profiles" ON profiles FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin can update all profiles" ON profiles FOR UPDATE USING (public.is_admin());
CREATE POLICY "Admin sees all bets" ON bets_history FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin sees all triggers" ON triggers_log FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin sees all balance history" ON balance_history FOR SELECT USING (public.is_admin());
