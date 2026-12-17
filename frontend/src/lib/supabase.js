import { createClient } from '@supabase/supabase-js';
import { buildDemoData } from './demoData';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const demoUser = {
  id: 'demo-local-user',
  email: 'demo@betedu.local',
};

const demoProfile = {
  id: demoUser.id,
  username: 'Demo',
  role: 'USER',
  balance: 1000,
  initial_balance: 1000,
};

const fake = buildDemoData();

const tableData = {
  profiles: [demoProfile, ...fake.profiles],
  balance_history: [{ balance: 1000, game_type: 'DEMO' }, ...fake.history],
  bets_history: fake.bets,
  triggers_log: fake.triggers,
};

const createOfflineQuery = (tableName) => {
  let pendingInsert = null;
  const filters = [];
  const applyFilters = (rows) => rows.filter((r) => filters.every(([op, col, val]) => (op === 'eq' ? r[col] === val : r[col] !== val)));

  const query = {
    select() { return this; },
    update() { return this; },
    insert(data) { 
      pendingInsert = Array.isArray(data) ? data : [data];
      return this; 
    },
    delete() { return this; },
    eq(col, val) { filters.push(['eq', col, val]); return this; },
    neq(col, val) { filters.push(['neq', col, val]); return this; },
    order() { return this; },
    limit() { return this; },
    single() {
      const rows = applyFilters(tableData[tableName] || []);
      return Promise.resolve({ data: rows[0] ?? tableData.profiles[0], error: null });
    },
    then(resolve, reject) {
      if (pendingInsert) {
        if (!tableData[tableName]) tableData[tableName] = [];
        tableData[tableName].push(...pendingInsert);
        pendingInsert = null;
      }
      const data = applyFilters(tableData[tableName] || []);
      return Promise.resolve({ data, error: null }).then(resolve, reject);
    },
    catch(reject) {
      return Promise.resolve({ data: null, error: null }).catch(reject);
    },
  };

  return query;
};

const createOfflineSupabase = () => ({
  auth: {
    getSession: async () => ({ data: { session: { user: demoUser } }, error: null }),
    signInWithPassword: async () => ({ data: { user: demoUser, session: { user: demoUser } }, error: null }),
    signUp: async () => ({ data: { user: demoUser, session: { user: demoUser } }, error: null }),
    signOut: async () => ({ error: null }),
  },
  from: (tableName) => createOfflineQuery(tableName),
});

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isSupabaseConfigured) {
  console.warn('Supabase nao configurado. Usando modo demo local para testes.');
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createOfflineSupabase();
