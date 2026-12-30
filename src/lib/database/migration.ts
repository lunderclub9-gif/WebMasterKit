import type {
  ToolHistoryEntry,
  ToolPreset,
  UserDataSnapshot,
  UserPreferences,
} from './types';

export const CURRENT_SCHEMA_VERSION = 1;

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'dark',
  locale: 'en',
  updatedAt: new Date(0).toISOString(),
};

/**
 * Pure conflict-resolution helper for hybrid sync and backup imports.
 * Prefers the newest timestamp while preserving union of favorites and non-duplicate presets.
 */
export function mergeSnapshots(
  local: UserDataSnapshot,
  remote: UserDataSnapshot
): { merged: UserDataSnapshot; conflicts: number } {
  let conflicts = 0;

  const localPrefTime = Date.parse(local.preferences.updatedAt || '1970-01-01');
  const remotePrefTime = Date.parse(remote.preferences.updatedAt || '1970-01-01');
  let preferences = local.preferences;
  if (localPrefTime !== remotePrefTime && (local.preferences.theme !== remote.preferences.theme || local.preferences.locale !== remote.preferences.locale)) {
    conflicts += 1;
  }
  if (remotePrefTime > localPrefTime) {
    preferences = remote.preferences;
  }

  const favSet = new Set<string>([...local.favorites, ...remote.favorites]);

  const historyMap = new Map<string, ToolHistoryEntry>();
  for (const item of [...local.history, ...remote.history]) {
    const existing = historyMap.get(item.toolId);
    if (!existing) {
      historyMap.set(item.toolId, { ...item });
    } else {
      const existingTime = Date.parse(existing.lastUsedAt);
      const nextTime = Date.parse(item.lastUsedAt);
      historyMap.set(item.toolId, {
        toolId: item.toolId,
        lastUsedAt: nextTime > existingTime ? item.lastUsedAt : existing.lastUsedAt,
        useCount: Math.max(existing.useCount, item.useCount),
      });
    }
  }

  const presetMap = new Map<string, ToolPreset>();
  for (const preset of local.presets) {
    presetMap.set(preset.id, preset);
  }
  for (const remotePreset of remote.presets) {
    const existing = presetMap.get(remotePreset.id);
    if (!existing) {
      presetMap.set(remotePreset.id, remotePreset);
    } else {
      const localTime = Date.parse(existing.updatedAt);
      const remoteTime = Date.parse(remotePreset.updatedAt);
      if (localTime !== remoteTime && JSON.stringify(existing.payload) !== JSON.stringify(remotePreset.payload)) {
        conflicts += 1;
      }
      if (remoteTime > localTime) {
        presetMap.set(remotePreset.id, remotePreset);
      }
    }
  }

  return {
    conflicts,
    merged: {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      preferences,
      favorites: Array.from(favSet),
      history: Array.from(historyMap.values())
        .sort((a, b) => Date.parse(b.lastUsedAt) - Date.parse(a.lastUsedAt))
        .slice(0, 20),
      presets: Array.from(presetMap.values()).sort(
        (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)
      ),
    },
  };
}

export function validateSnapshot(input: unknown): UserDataSnapshot {
  if (!input || typeof input !== 'object') {
    throw new Error('Backup file must be a valid JSON object.');
  }
  const obj = input as Partial<UserDataSnapshot>;
  if (typeof obj.schemaVersion !== 'number' || obj.schemaVersion < 1) {
    throw new Error('Missing or unsupported backup schemaVersion.');
  }

  const prefs = obj.preferences;
  const theme = prefs?.theme === 'light' ? 'light' : 'dark';
  const locale = prefs?.locale === 'fr' || prefs?.locale === 'ar' ? prefs.locale : 'en';
  const updatedAt = typeof prefs?.updatedAt === 'string' ? prefs.updatedAt : new Date().toISOString();

  const favorites = Array.isArray(obj.favorites)
    ? Array.from(new Set(obj.favorites.filter((id): id is string => typeof id === 'string' && id.length <= 64)))
    : [];

  const history = Array.isArray(obj.history)
    ? obj.history
        .filter(
          (entry): entry is ToolHistoryEntry =>
            !!entry &&
            typeof entry.toolId === 'string' &&
            typeof entry.lastUsedAt === 'string' &&
            typeof entry.useCount === 'number'
        )
        .slice(0, 20)
    : [];

  const presets = Array.isArray(obj.presets)
    ? obj.presets
        .filter(
          (p): p is ToolPreset =>
            !!p &&
            typeof p.id === 'string' &&
            typeof p.toolId === 'string' &&
            typeof p.name === 'string' &&
            typeof p.payload === 'object' &&
            p.payload !== null &&
            typeof p.updatedAt === 'string'
        )
        .slice(0, 100)
    : [];

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    preferences: { theme, locale, updatedAt },
    favorites,
    history,
    presets,
  };
}
