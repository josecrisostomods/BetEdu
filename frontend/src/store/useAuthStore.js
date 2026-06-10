import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const useAuthStore = create((set, get) => ({
  currentUser: null,
  profile: null,
  isLoggedIn: false,
  isAdmin: false,
  loading: true,

  // Inicializa a sessão ao carregar a app
  initialize: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        set({
          currentUser: session.user,
          profile,
          isLoggedIn: true,
          isAdmin: profile?.role === 'ADMIN',
          loading: false,
        });
      } else {
        set({ loading: false });
      }
    } catch (error) {
      console.error('Erro ao inicializar sessão:', error);
      set({ loading: false });
    }
  },

  // Login com username + senha
  login: async (username, password) => {
    // Supabase Auth usa email, então geramos um email fake baseado no username
    const fakeEmail = `${username.toLowerCase().trim()}@betedu.local`;

    const { data, error } = await supabase.auth.signInWithPassword({
      email: fakeEmail,
      password,
    });

    if (error) {
      throw new Error(
        error.message === 'Invalid login credentials'
          ? 'Usuário ou senha incorretos'
          : error.message
      );
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    set({
      currentUser: data.user,
      profile,
      isLoggedIn: true,
      isAdmin: profile?.role === 'ADMIN',
    });

    return profile;
  },

  // Registro de novo usuário
  register: async (username, password) => {
    const trimmed = username.trim();
    if (trimmed.length < 3) throw new Error('Usuário deve ter pelo menos 3 caracteres');
    if (password.length < 6) throw new Error('Senha deve ter pelo menos 6 caracteres');

    const fakeEmail = `${trimmed.toLowerCase()}@betedu.local`;

    const { data, error } = await supabase.auth.signUp({
      email: fakeEmail,
      password,
      options: {
        data: { username: trimmed, role: 'USER' },
      },
    });

    if (error) {
      if (error.message.includes('already registered')) {
        throw new Error('Este nome de usuário já está em uso');
      }
      throw new Error(error.message);
    }

    // Aguarda um momento para o trigger criar o profile
    await new Promise(resolve => setTimeout(resolve, 500));

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    set({
      currentUser: data.user,
      profile,
      isLoggedIn: true,
      isAdmin: false,
    });

    return profile;
  },

  // Login do Admin (sem credenciais hardcoded, usa o Supabase diretamente)
  adminLogin: async (username, password) => {
    const fakeEmail = `${username.toLowerCase()}@betedu.admin`;

    // Tenta fazer login
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email: fakeEmail,
      password: password,
    });

    if (loginError) {
      throw new Error('Credenciais de administrador inválidas. O Admin deve ser criado via script no servidor.');
    }

    const user = loginData.user;
    
    // Garante que o role é ADMIN (por segurança, embora a política só deixe o admin logar se ele já tiver sido criado como admin)
    await supabase
      .from('profiles')
      .update({ role: 'ADMIN' })
      .eq('id', user.id);

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    set({
      currentUser: user,
      profile: { ...profile, role: 'ADMIN' },
      isLoggedIn: true,
      isAdmin: true,
    });

    return profile;
  },

  // Logout
  logout: async () => {
    await supabase.auth.signOut();
    set({
      currentUser: null,
      profile: null,
      isLoggedIn: false,
      isAdmin: false,
    });
  },

  // Atualiza o profile local (após mudança de saldo etc)
  refreshProfile: async () => {
    const { currentUser } = get();
    if (!currentUser) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', currentUser.id)
      .single();

    set({ profile });
  },
}));

export default useAuthStore;
