import { createClient } from '@supabase/supabase-js';
import 'dotenv/config'; // Requires npm install dotenv no backend ou rodar na pasta certa

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'COLOQUE_AQUI_A_URL';
const supabaseKey = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || 'COLOQUE_AQUI_A_CHAVE_SERVICE_ROLE';

if (!supabaseUrl || !supabaseKey) {
  console.error("❌ ERRO: Faltam credenciais do Supabase no ambiente (Service Role Key necessária).");
  process.exit(1);
}

// Usamos a chave SERVICE_ROLE para bypassar RLS e poder criar usuários e setar o role = ADMIN
const supabase = createClient(supabaseUrl, supabaseKey);

async function createAdmin() {
  const adminUser = 'admin'; // Altere conforme necessário
  const adminPass = 'admin123'; // Altere conforme necessário
  const fakeEmail = `${adminUser}@betedu.admin`;

  console.log(`⏳ Criando usuário admin: ${fakeEmail}...`);

  // 1. Criar o usuário no Auth
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: fakeEmail,
    password: adminPass,
    email_confirm: true,
    user_metadata: { username: adminUser, role: 'ADMIN' }
  });

  if (authError) {
    if (authError.message.includes('User already registered')) {
      console.log(`⚠️ Usuário já existe no Auth.`);
    } else {
      console.error(`❌ Erro no Auth:`, authError.message);
      return;
    }
  } else {
    console.log(`✅ Usuário criado no Auth com ID: ${authData.user.id}`);
  }

  // 2. Garantir que o perfil existe e atualizar o role para ADMIN (caso a trigger não tenha rodado rápido o suficiente ou já exista)
  // Como estamos usando a Service Role, podemos atualizar direto na tabela profiles.
  
  // Para atualizar, precisamos do ID. Se já existia, vamos buscar o ID.
  let userId = authData?.user?.id;
  if (!userId) {
    // Busca o ID do usuário pelo email usando admin.listUsers() ou pelo database
    const { data: users, error: listError } = await supabase.auth.admin.listUsers();
    if (listError) {
       console.error(`❌ Erro ao listar usuários:`, listError.message);
       return;
    }
    const existingUser = users.users.find(u => u.email === fakeEmail);
    if (existingUser) {
        userId = existingUser.id;
    }
  }

  if (userId) {
      console.log(`⏳ Atualizando profile (role=ADMIN) para o ID: ${userId}...`);
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ role: 'ADMIN' })
        .eq('id', userId);

      if (profileError) {
          console.error(`❌ Erro ao atualizar profile:`, profileError.message);
      } else {
          console.log(`✅ Profile atualizado com sucesso! Conta Admin pronta para uso.`);
          console.log(`👉 Acesse a plataforma e logue com Username: ${adminUser} e Senha: ${adminPass}`);
      }
  }
}

createAdmin();
