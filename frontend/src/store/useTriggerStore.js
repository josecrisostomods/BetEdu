import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const useTriggerStore = create((set, get) => ({
  triggers: [],
  triggerCounts: {},

  // Registra um gatilho psicológico ativado
  recordTrigger: async (triggerType, gameType, description, userId) => {
    if (!userId) return;

    const triggerData = {
      user_id: userId,
      trigger_type: triggerType,
      game_type: gameType,
      description,
    };

    // Salva no Supabase
    await supabase.from('triggers_log').insert(triggerData);

    // Atualiza estado local
    set(state => ({
      triggers: [...state.triggers, { ...triggerData, created_at: new Date().toISOString() }],
    }));
  },

  // Carrega gatilhos do usuário logado
  loadUserTriggers: async (userId) => {
    if (!userId) return;

    const { data } = await supabase
      .from('triggers_log')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(100);

    set({ triggers: data || [] });
  },

  // Admin: carrega todos os gatilhos de todos os usuários
  loadAllTriggers: async () => {
    const { data } = await supabase
      .from('triggers_log')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(500);

    // Computa contagens por tipo
    const counts = {};
    (data || []).forEach(t => {
      counts[t.trigger_type] = (counts[t.trigger_type] || 0) + 1;
    });

    set({ triggers: data || [], triggerCounts: counts });
  },

  // Reset local
  reset: () => set({ triggers: [], triggerCounts: {} }),
}));

export default useTriggerStore;
