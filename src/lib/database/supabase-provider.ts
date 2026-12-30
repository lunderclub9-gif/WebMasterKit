import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { LocalDatabaseProvider } from './local-provider';
import { CURRENT_SCHEMA_VERSION, validateSnapshot } from './migration';
import type {
  DatabaseDiagnostic,
  DatabaseProvider,
  SyncMetadata,
  ToolHistoryEntry,
  ToolPreset,
  UserDataSnapshot,
  UserPreferences,
} from './types';

export interface SupabaseConfig {
  url: string;
  publishableKey: string;
}

export function isValidSupabaseConfig(config: Partial<SupabaseConfig>): config is SupabaseConfig {
  if (!config.url || !config.publishableKey) return false;
  try {
    const parsed = new URL(config.url);
    return parsed.protocol === 'https:' || parsed.hostname === 'localhost';
  } catch {
    return false;
  }
}

export class SupabaseDatabaseProvider implements DatabaseProvider {
  readonly mode = 'supabase' as const;
  private client: SupabaseClient | null = null;
  private localFallback = new LocalDatabaseProvider();
  private config: Partial<SupabaseConfig>;

  constructor(config: Partial<SupabaseConfig>) {
    this.config = config;
    if (isValidSupabaseConfig(config)) {
      this.client = createClient(config.url, config.publishableKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      });
    }
  }

  get isConfigured(): boolean {
    return this.client !== null;
  }

  async init(): Promise<DatabaseDiagnostic> {
    if (!this.client) {
      return {
        configuredMode: 'supabase',
        activeMode: 'local',
        supabaseConfigured: false,
        usingFallback: true,
        storageEngine: 'indexeddb',
        message: 'Supabase credentials are missing or invalid. Running safely in Local mode.',
      };
    }

    try {
      const { error } = await this.client.auth.getSession();
      if (error) {
        return {
          configuredMode: 'supabase',
          activeMode: 'local',
          supabaseConfigured: true,
          usingFallback: true,
          storageEngine: 'indexeddb',
          message: `Supabase unreachable (${error.message}). Falling back to Local mode.`,
        };
      }
      return {
        configuredMode: 'supabase',
        activeMode: 'supabase',
        supabaseConfigured: true,
        usingFallback: false,
        storageEngine: 'supabase+indexeddb',
        message: 'Connected to Supabase client. Sign in optionally to sync private preferences.',
      };
    } catch {
      return {
        configuredMode: 'supabase',
        activeMode: 'local',
        supabaseConfigured: true,
        usingFallback: true,
        storageEngine: 'indexeddb',
        message: 'Network unavailable for Supabase. Falling back to Local mode.',
      };
    }
  }

  private async getUserId(): Promise<string | null> {
    if (!this.client) return null;
    try {
      const { data } = await this.client.auth.getUser();
      return data.user?.id ?? null;
    } catch {
      return null;
    }
  }

  async getPreferences(): Promise<UserPreferences> {
    const userId = await this.getUserId();
    if (!this.client || !userId) return this.localFallback.getPreferences();
    try {
      const { data, error } = await this.client
        .from('user_preferences')
        .select('theme, locale, updated_at')
        .eq('user_id', userId)
        .maybeSingle();
      if (error || !data) return this.localFallback.getPreferences();
      return {
        theme: data.theme === 'light' ? 'light' : 'dark',
        locale: data.locale === 'fr' || data.locale === 'ar' ? data.locale : 'en',
        updatedAt: data.updated_at,
      };
    } catch {
      return this.localFallback.getPreferences();
    }
  }

  async savePreferences(prefs: UserPreferences): Promise<void> {
    await this.localFallback.savePreferences(prefs);
    const userId = await this.getUserId();
    if (!this.client || !userId) return;
    await this.client.from('user_preferences').upsert({
      user_id: userId,
      theme: prefs.theme,
      locale: prefs.locale,
      updated_at: prefs.updatedAt,
    });
  }

  async getFavorites(): Promise<string[]> {
    const userId = await this.getUserId();
    if (!this.client || !userId) return this.localFallback.getFavorites();
    try {
      const { data, error } = await this.client
        .from('user_favorites')
        .select('tool_id')
        .eq('user_id', userId);
      if (error || !data) return this.localFallback.getFavorites();
      return data.map((row) => row.tool_id as string);
    } catch {
      return this.localFallback.getFavorites();
    }
  }

  async toggleFavorite(toolId: string): Promise<string[]> {
    const next = await this.localFallback.toggleFavorite(toolId);
    const userId = await this.getUserId();
    if (!this.client || !userId) return next;
    if (next.includes(toolId)) {
      await this.client.from('user_favorites').upsert({ user_id: userId, tool_id: toolId });
    } else {
      await this.client.from('user_favorites').delete().eq('user_id', userId).eq('tool_id', toolId);
    }
    return next;
  }

  async getHistory(): Promise<ToolHistoryEntry[]> {
    const userId = await this.getUserId();
    if (!this.client || !userId) return this.localFallback.getHistory();
    try {
      const { data, error } = await this.client
        .from('user_tool_history')
        .select('tool_id, last_used_at, use_count')
        .eq('user_id', userId)
        .order('last_used_at', { ascending: false })
        .limit(15);
      if (error || !data) return this.localFallback.getHistory();
      return data.map((row) => ({
        toolId: row.tool_id as string,
        lastUsedAt: row.last_used_at as string,
        useCount: Number(row.use_count),
      }));
    } catch {
      return this.localFallback.getHistory();
    }
  }

  async recordToolUse(toolId: string): Promise<ToolHistoryEntry[]> {
    const next = await this.localFallback.recordToolUse(toolId);
    const userId = await this.getUserId();
    if (!this.client || !userId) return next;
    const entry = next.find((h) => h.toolId === toolId);
    if (entry) {
      await this.client.from('user_tool_history').upsert({
        user_id: userId,
        tool_id: entry.toolId,
        last_used_at: entry.lastUsedAt,
        use_count: entry.useCount,
      });
    }
    return next;
  }

  async getPresets(toolId?: string): Promise<ToolPreset[]> {
    const userId = await this.getUserId();
    if (!this.client || !userId) return this.localFallback.getPresets(toolId);
    try {
      let query = this.client
        .from('user_presets')
        .select('id, tool_id, name, payload, updated_at')
        .eq('user_id', userId);
      if (toolId) query = query.eq('tool_id', toolId);
      const { data, error } = await query;
      if (error || !data) return this.localFallback.getPresets(toolId);
      return data.map((row) => ({
        id: row.id as string,
        toolId: row.tool_id as string,
        name: row.name as string,
        payload: (row.payload ?? {}) as Record<string, string | boolean | number>,
        updatedAt: row.updated_at as string,
      }));
    } catch {
      return this.localFallback.getPresets(toolId);
    }
  }

  async savePreset(preset: Omit<ToolPreset, 'updatedAt'>): Promise<ToolPreset[]> {
    const next = await this.localFallback.savePreset(preset);
    const userId = await this.getUserId();
    if (!this.client || !userId) return next;
    const saved = next.find((p) => p.id === preset.id);
    if (saved) {
      await this.client.from('user_presets').upsert({
        id: saved.id,
        user_id: userId,
        tool_id: saved.toolId,
        name: saved.name,
        payload: saved.payload,
        updated_at: saved.updatedAt,
      });
    }
    return next;
  }

  async deletePreset(id: string): Promise<ToolPreset[]> {
    const next = await this.localFallback.deletePreset(id);
    const userId = await this.getUserId();
    if (!this.client || !userId) return next;
    await this.client.from('user_presets').delete().eq('user_id', userId).eq('id', id);
    return next;
  }

  async getSyncMetadata(): Promise<SyncMetadata> {
    return this.localFallback.getSyncMetadata();
  }

  async exportSnapshot(): Promise<UserDataSnapshot> {
    const [preferences, favorites, history, presets] = await Promise.all([
      this.getPreferences(),
      this.getFavorites(),
      this.getHistory(),
      this.getPresets(),
    ]);
    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      preferences,
      favorites,
      history,
      presets,
    };
  }

  async importSnapshot(snapshot: UserDataSnapshot): Promise<{ importedFavorites: number; importedPresets: number }> {
    const clean = validateSnapshot(snapshot);
    const result = await this.localFallback.importSnapshot(clean);
    const userId = await this.getUserId();
    if (!this.client || !userId) return result;
    await this.savePreferences(clean.preferences);
    for (const toolId of clean.favorites) {
      await this.client.from('user_favorites').upsert({ user_id: userId, tool_id: toolId });
    }
    for (const preset of clean.presets) {
      await this.client.from('user_presets').upsert({
        id: preset.id,
        user_id: userId,
        tool_id: preset.toolId,
        name: preset.name,
        payload: preset.payload,
        updated_at: preset.updatedAt,
      });
    }
    return result;
  }

  async clearLocalData(): Promise<void> {
    await this.localFallback.clearLocalData();
  }
}
