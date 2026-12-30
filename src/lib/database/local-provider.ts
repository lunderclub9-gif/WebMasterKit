import {
  CURRENT_SCHEMA_VERSION,
  DEFAULT_PREFERENCES,
  validateSnapshot,
} from './migration';
import type {
  DatabaseDiagnostic,
  DatabaseProvider,
  SyncMetadata,
  ToolHistoryEntry,
  ToolPreset,
  UserDataSnapshot,
  UserPreferences,
} from './types';

const DB_NAME = 'webmasterkit_local_v1';
const DB_VERSION = 1;
const PREFS_KEY = 'wmk_prefs_v1';

interface StoreMap {
  favorites: string[];
  history: ToolHistoryEntry[];
  presets: ToolPreset[];
  syncMeta: SyncMetadata;
}

const DEFAULT_SYNC_META: SyncMetadata = {
  lastSyncedAt: null,
  lastSyncStatus: 'idle',
  lastSyncMessage: null,
  pendingChanges: 0,
};

function canUseIndexedDB(): boolean {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

function canUseLocalStorage(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage !== null;
  } catch {
    return false;
  }
}

export class LocalDatabaseProvider implements DatabaseProvider {
  readonly mode = 'local' as const;
  private dbPromise: Promise<IDBDatabase> | null = null;
  private memoryFallback: StoreMap = {
    favorites: [],
    history: [],
    presets: [],
    syncMeta: { ...DEFAULT_SYNC_META },
  };
  private memoryPrefs: UserPreferences = { ...DEFAULT_PREFERENCES };
  private usingMemory = false;

  private openDB(): Promise<IDBDatabase> {
    if (!canUseIndexedDB()) {
      this.usingMemory = true;
      return Promise.reject(new Error('IndexedDB unavailable'));
    }
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('kv')) {
          db.createObjectStore('kv');
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        this.usingMemory = true;
        reject(request.error ?? new Error('Failed to open IndexedDB'));
      };
    });
    return this.dbPromise;
  }

  private async readKey<K extends keyof StoreMap>(key: K, fallback: StoreMap[K]): Promise<StoreMap[K]> {
    try {
      const db = await this.openDB();
      return await new Promise<StoreMap[K]>((resolve) => {
        const tx = db.transaction('kv', 'readonly');
        const req = tx.objectStore('kv').get(key);
        req.onsuccess = () => resolve((req.result as StoreMap[K] | undefined) ?? fallback);
        req.onerror = () => resolve(fallback);
      });
    } catch {
      this.usingMemory = true;
      return this.memoryFallback[key];
    }
  }

  private async writeKey<K extends keyof StoreMap>(key: K, value: StoreMap[K]): Promise<void> {
    this.memoryFallback[key] = value;
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      this.usingMemory = true;
    }
  }

  async init(): Promise<DatabaseDiagnostic> {
    try {
      await this.openDB();
      return {
        configuredMode: 'local',
        activeMode: 'local',
        supabaseConfigured: false,
        usingFallback: false,
        storageEngine: 'indexeddb',
        message: 'Running in Local mode using browser IndexedDB and local preferences.',
      };
    } catch {
      return {
        configuredMode: 'local',
        activeMode: 'local',
        supabaseConfigured: false,
        usingFallback: true,
        storageEngine: 'memory',
        message: 'Browser storage is unavailable; using temporary in-memory storage for this session.',
      };
    }
  }

  async getPreferences(): Promise<UserPreferences> {
    if (!canUseLocalStorage()) return this.memoryPrefs;
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return { ...DEFAULT_PREFERENCES };
      const parsed = JSON.parse(raw) as Partial<UserPreferences>;
      return {
        theme: parsed.theme === 'light' ? 'light' : 'dark',
        locale: parsed.locale === 'fr' || parsed.locale === 'ar' ? parsed.locale : 'en',
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : DEFAULT_PREFERENCES.updatedAt,
      };
    } catch {
      return { ...DEFAULT_PREFERENCES };
    }
  }

  async savePreferences(prefs: UserPreferences): Promise<void> {
    this.memoryPrefs = prefs;
    if (!canUseLocalStorage()) return;
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore quota/privacy-mode write errors safely
    }
  }

  async getFavorites(): Promise<string[]> {
    return this.readKey('favorites', []);
  }

  async toggleFavorite(toolId: string): Promise<string[]> {
    const current = await this.getFavorites();
    const next = current.includes(toolId)
      ? current.filter((id) => id !== toolId)
      : [...current, toolId];
    await this.writeKey('favorites', next);
    await this.bumpPending();
    return next;
  }

  async getHistory(): Promise<ToolHistoryEntry[]> {
    const list = await this.readKey('history', []);
    return [...list].sort((a, b) => Date.parse(b.lastUsedAt) - Date.parse(a.lastUsedAt));
  }

  async recordToolUse(toolId: string): Promise<ToolHistoryEntry[]> {
    const current = await this.getHistory();
    const existing = current.find((h) => h.toolId === toolId);
    const now = new Date().toISOString();
    const next = existing
      ? current.map((h) =>
          h.toolId === toolId ? { ...h, lastUsedAt: now, useCount: h.useCount + 1 } : h
        )
      : [{ toolId, lastUsedAt: now, useCount: 1 }, ...current];
    const trimmed = next
      .sort((a, b) => Date.parse(b.lastUsedAt) - Date.parse(a.lastUsedAt))
      .slice(0, 15);
    await this.writeKey('history', trimmed);
    return trimmed;
  }

  async getPresets(toolId?: string): Promise<ToolPreset[]> {
    const all = await this.readKey('presets', []);
    return toolId ? all.filter((p) => p.toolId === toolId) : all;
  }

  async savePreset(preset: Omit<ToolPreset, 'updatedAt'>): Promise<ToolPreset[]> {
    const all = await this.getPresets();
    const updated: ToolPreset = { ...preset, updatedAt: new Date().toISOString() };
    const next = [updated, ...all.filter((p) => p.id !== preset.id)].slice(0, 100);
    await this.writeKey('presets', next);
    await this.bumpPending();
    return next;
  }

  async deletePreset(id: string): Promise<ToolPreset[]> {
    const all = await this.getPresets();
    const next = all.filter((p) => p.id !== id);
    await this.writeKey('presets', next);
    await this.bumpPending();
    return next;
  }

  async getSyncMetadata(): Promise<SyncMetadata> {
    return this.readKey('syncMeta', { ...DEFAULT_SYNC_META });
  }

  async saveSyncMetadata(meta: SyncMetadata): Promise<void> {
    await this.writeKey('syncMeta', meta);
  }

  private async bumpPending(): Promise<void> {
    const meta = await this.getSyncMetadata();
    await this.writeKey('syncMeta', { ...meta, pendingChanges: meta.pendingChanges + 1 });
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

  async importSnapshot(
    snapshot: UserDataSnapshot
  ): Promise<{ importedFavorites: number; importedPresets: number }> {
    const clean = validateSnapshot(snapshot);
    await this.savePreferences(clean.preferences);
    await this.writeKey('favorites', clean.favorites);
    await this.writeKey('history', clean.history);
    await this.writeKey('presets', clean.presets);
    return {
      importedFavorites: clean.favorites.length,
      importedPresets: clean.presets.length,
    };
  }

  async clearLocalData(): Promise<void> {
    this.memoryFallback = {
      favorites: [],
      history: [],
      presets: [],
      syncMeta: { ...DEFAULT_SYNC_META },
    };
    this.memoryPrefs = { ...DEFAULT_PREFERENCES };
    if (canUseLocalStorage()) {
      try {
        localStorage.removeItem(PREFS_KEY);
      } catch {
        // Ignore
      }
    }
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve) => {
        const tx = db.transaction('kv', 'readwrite');
        tx.objectStore('kv').clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
      // Ignore
    }
  }

  get isMemoryFallback(): boolean {
    return this.usingMemory;
  }
}
