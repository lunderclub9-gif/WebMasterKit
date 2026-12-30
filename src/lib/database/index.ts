import { HybridDatabaseProvider } from './hybrid-provider';
import { LocalDatabaseProvider } from './local-provider';
import { SupabaseDatabaseProvider } from './supabase-provider';
import type { DatabaseMode, DatabaseProvider } from './types';

function readEnv(key: string): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  return env[key]?.trim() ?? '';
}

export function resolveConfiguredMode(): DatabaseMode {
  const raw = (readEnv('VITE_DATABASE_MODE') || readEnv('PUBLIC_DATABASE_MODE') || 'local').toLowerCase();
  if (raw === 'supabase' || raw === 'hybrid') return raw;
  return 'local';
}

export function createDatabaseProvider(): DatabaseProvider {
  const mode = resolveConfiguredMode();
  const url = readEnv('VITE_SUPABASE_URL') || readEnv('PUBLIC_SUPABASE_URL');
  const publishableKey =
    readEnv('VITE_SUPABASE_PUBLISHABLE_KEY') || readEnv('PUBLIC_SUPABASE_PUBLISHABLE_KEY');

  if (mode === 'supabase') {
    return new SupabaseDatabaseProvider({ url, publishableKey });
  }
  if (mode === 'hybrid') {
    return new HybridDatabaseProvider({ url, publishableKey });
  }
  return new LocalDatabaseProvider();
}

export const db = createDatabaseProvider();
export * from './types';
export { mergeSnapshots, validateSnapshot } from './migration';
