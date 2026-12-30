import { LocalDatabaseProvider } from './local-provider';
import { mergeSnapshots } from './migration';
import { SupabaseDatabaseProvider, type SupabaseConfig } from './supabase-provider';
import type {
  DatabaseDiagnostic,
  DatabaseProvider,
  SyncMetadata,
  SyncResult,
  ToolHistoryEntry,
  ToolPreset,
  UserDataSnapshot,
  UserPreferences,
} from './types';

export class HybridDatabaseProvider implements DatabaseProvider {
  readonly mode = 'hybrid' as const;
  private local = new LocalDatabaseProvider();
  private cloud: SupabaseDatabaseProvider;

  constructor(config: Partial<SupabaseConfig>) {
    this.cloud = new SupabaseDatabaseProvider(config);
  }

  async init(): Promise<DatabaseDiagnostic> {
    await this.local.init();
    if (!this.cloud.isConfigured) {
      return {
        configuredMode: 'hybrid',
        activeMode: 'local',
        supabaseConfigured: false,
        usingFallback: true,
        storageEngine: 'indexeddb',
        message: 'Hybrid mode requested, but Supabase credentials are not set. Local data stays active and safe.',
      };
    }
    return {
      configuredMode: 'hybrid',
      activeMode: 'hybrid',
      supabaseConfigured: true,
      usingFallback: false,
      storageEngine: 'supabase+indexeddb',
      message: 'Hybrid mode active. Data stays local-first and syncs only when authorized and triggered.',
    };
  }

  getPreferences(): Promise<UserPreferences> {
    return this.local.getPreferences();
  }

  savePreferences(prefs: UserPreferences): Promise<void> {
    return this.local.savePreferences(prefs);
  }

  getFavorites(): Promise<string[]> {
    return this.local.getFavorites();
  }

  toggleFavorite(toolId: string): Promise<string[]> {
    return this.local.toggleFavorite(toolId);
  }

  getHistory(): Promise<ToolHistoryEntry[]> {
    return this.local.getHistory();
  }

  recordToolUse(toolId: string): Promise<ToolHistoryEntry[]> {
    return this.local.recordToolUse(toolId);
  }

  getPresets(toolId?: string): Promise<ToolPreset[]> {
    return this.local.getPresets(toolId);
  }

  savePreset(preset: Omit<ToolPreset, 'updatedAt'>): Promise<ToolPreset[]> {
    return this.local.savePreset(preset);
  }

  deletePreset(id: string): Promise<ToolPreset[]> {
    return this.local.deletePreset(id);
  }

  exportSnapshot(): Promise<UserDataSnapshot> {
    return this.local.exportSnapshot();
  }

  importSnapshot(snapshot: UserDataSnapshot): Promise<{ importedFavorites: number; importedPresets: number }> {
    return this.local.importSnapshot(snapshot);
  }

  clearLocalData(): Promise<void> {
    return this.local.clearLocalData();
  }

  getSyncMetadata(): Promise<SyncMetadata> {
    return this.local.getSyncMetadata();
  }

  async syncNow(): Promise<SyncResult> {
    const now = new Date().toISOString();
    if (!this.cloud.isConfigured) {
      const msg = 'Cloud sync is disabled because no Supabase URL or publishable key is configured.';
      await this.local.saveSyncMetadata({
        lastSyncedAt: null,
        lastSyncStatus: 'idle',
        lastSyncMessage: msg,
        pendingChanges: (await this.local.getSyncMetadata()).pendingChanges,
      });
      return { ok: false, status: 'idle', message: msg, conflictsResolved: 0, mergedAt: now };
    }

    try {
      const [localSnap, remoteSnap] = await Promise.all([
        this.local.exportSnapshot(),
        this.cloud.exportSnapshot(),
      ]);
      const { merged, conflicts } = mergeSnapshots(localSnap, remoteSnap);
      await this.local.importSnapshot(merged);
      await this.cloud.importSnapshot(merged);

      const status = conflicts > 0 ? 'conflict' : 'ok';
      const message =
        conflicts > 0
          ? `Synchronized cleanly; resolved ${conflicts} timestamp conflict(s) keeping newest values.`
          : 'Local and cloud records synchronized with no conflicts.';
      await this.local.saveSyncMetadata({
        lastSyncedAt: now,
        lastSyncStatus: status,
        lastSyncMessage: message,
        pendingChanges: 0,
      });
      return { ok: true, status, message, conflictsResolved: conflicts, mergedAt: now };
    } catch (err) {
      const message =
        err instanceof Error
          ? `Sync failed; local data preserved (${err.message}).`
          : 'Sync failed; local data preserved.';
      await this.local.saveSyncMetadata({
        lastSyncedAt: (await this.local.getSyncMetadata()).lastSyncedAt,
        lastSyncStatus: 'error',
        lastSyncMessage: message,
        pendingChanges: (await this.local.getSyncMetadata()).pendingChanges,
      });
      return { ok: false, status: 'error', message, conflictsResolved: 0, mergedAt: now };
    }
  }
}
