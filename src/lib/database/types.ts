export type DatabaseMode = 'local' | 'supabase' | 'hybrid';
export type ThemeMode = 'dark' | 'light';
export type LocaleCode = 'en' | 'fr' | 'ar';

export interface UserPreferences {
  theme: ThemeMode;
  locale: LocaleCode;
  updatedAt: string;
}

export interface ToolHistoryEntry {
  toolId: string;
  lastUsedAt: string;
  useCount: number;
}

export interface ToolPreset {
  id: string;
  toolId: string;
  name: string;
  payload: Record<string, string | boolean | number>;
  updatedAt: string;
}

export interface SyncMetadata {
  lastSyncedAt: string | null;
  lastSyncStatus: 'idle' | 'ok' | 'error' | 'conflict';
  lastSyncMessage: string | null;
  pendingChanges: number;
}

export interface UserDataSnapshot {
  schemaVersion: number;
  exportedAt: string;
  preferences: UserPreferences;
  favorites: string[];
  history: ToolHistoryEntry[];
  presets: ToolPreset[];
}

export interface SyncResult {
  ok: boolean;
  status: 'idle' | 'ok' | 'error' | 'conflict';
  message: string;
  conflictsResolved: number;
  mergedAt: string;
}

export interface DatabaseDiagnostic {
  configuredMode: DatabaseMode;
  activeMode: DatabaseMode;
  supabaseConfigured: boolean;
  usingFallback: boolean;
  storageEngine: 'indexeddb' | 'memory' | 'supabase+indexeddb';
  message: string;
}

export interface DatabaseProvider {
  readonly mode: DatabaseMode;
  init(): Promise<DatabaseDiagnostic>;
  getPreferences(): Promise<UserPreferences>;
  savePreferences(prefs: UserPreferences): Promise<void>;
  getFavorites(): Promise<string[]>;
  toggleFavorite(toolId: string): Promise<string[]>;
  getHistory(): Promise<ToolHistoryEntry[]>;
  recordToolUse(toolId: string): Promise<ToolHistoryEntry[]>;
  getPresets(toolId?: string): Promise<ToolPreset[]>;
  savePreset(preset: Omit<ToolPreset, 'updatedAt'>): Promise<ToolPreset[]>;
  deletePreset(id: string): Promise<ToolPreset[]>;
  exportSnapshot(): Promise<UserDataSnapshot>;
  importSnapshot(snapshot: UserDataSnapshot): Promise<{ importedFavorites: number; importedPresets: number }>;
  clearLocalData(): Promise<void>;
  getSyncMetadata(): Promise<SyncMetadata>;
  syncNow?(): Promise<SyncResult>;
}
