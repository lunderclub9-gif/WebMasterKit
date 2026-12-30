import test from 'node:test';
import assert from 'node:assert/strict';
import { LocalDatabaseProvider } from './local-provider';
import { SupabaseDatabaseProvider, isValidSupabaseConfig } from './supabase-provider';
import { HybridDatabaseProvider } from './hybrid-provider';
import { mergeSnapshots, validateSnapshot, CURRENT_SCHEMA_VERSION } from './migration';
import type { UserDataSnapshot } from './types';

test('Local mode works with zero Supabase configuration (memory fallback in Node)', async () => {
  const provider = new LocalDatabaseProvider();
  const diag = await provider.init();
  assert.equal(diag.activeMode, 'local');

  const favs = await provider.toggleFavorite('json-formatter');
  assert.deepEqual(favs, ['json-formatter']);

  const history = await provider.recordToolUse('slug-generator');
  assert.equal(history[0].toolId, 'slug-generator');

  const presets = await provider.savePreset({
    id: 'p1',
    toolId: 'meta-tag-generator',
    name: 'Default Blog',
    payload: { title: 'My Blog' },
  });
  assert.equal(presets.length, 1);

  const snapshot = await provider.exportSnapshot();
  assert.equal(snapshot.schemaVersion, CURRENT_SCHEMA_VERSION);
  assert.deepEqual(snapshot.favorites, ['json-formatter']);

  await provider.clearLocalData();
  assert.deepEqual(await provider.getFavorites(), []);

  await provider.importSnapshot(snapshot);
  assert.deepEqual(await provider.getFavorites(), ['json-formatter']);
  assert.equal((await provider.getPresets()).length, 1);
});

test('Supabase mode safely falls back to Local mode when credentials are missing or invalid', async () => {
  assert.equal(isValidSupabaseConfig({ url: '', publishableKey: '' }), false);
  assert.equal(isValidSupabaseConfig({ url: 'javascript:alert(1)', publishableKey: 'abc' }), false);
  assert.equal(isValidSupabaseConfig({ url: 'https://demo.supabase.co', publishableKey: 'sb_pub_123' }), true);

  const provider = new SupabaseDatabaseProvider({ url: '', publishableKey: '' });
  const diag = await provider.init();
  assert.equal(diag.activeMode, 'local');
  assert.equal(diag.usingFallback, true);
  assert.equal(diag.supabaseConfigured, false);
});

test('Hybrid mode keeps local data safe when cloud sync is not configured', async () => {
  const provider = new HybridDatabaseProvider({ url: '', publishableKey: '' });
  const diag = await provider.init();
  assert.equal(diag.activeMode, 'local');
  await provider.toggleFavorite('regex-tester');
  const syncRes = await provider.syncNow();
  assert.equal(syncRes.ok, false);
  assert.deepEqual(await provider.getFavorites(), ['regex-tester']);
});

test('mergeSnapshots resolves conflicts deterministically by newest timestamp without duplicates', () => {
  const local: UserDataSnapshot = {
    schemaVersion: 1,
    exportedAt: '2026-12-01T00:00:00.000Z',
    preferences: { theme: 'dark', locale: 'en', updatedAt: '2026-12-01T00:00:00.000Z' },
    favorites: ['json-formatter', 'slug-generator'],
    history: [{ toolId: 'json-formatter', lastUsedAt: '2026-12-01T10:00:00.000Z', useCount: 3 }],
    presets: [
      { id: 'p1', toolId: 'slug-generator', name: 'Old', payload: { sep: '-' }, updatedAt: '2026-12-01T08:00:00.000Z' },
    ],
  };

  const remote: UserDataSnapshot = {
    schemaVersion: 1,
    exportedAt: '2026-12-02T00:00:00.000Z',
    preferences: { theme: 'light', locale: 'fr', updatedAt: '2026-12-02T00:00:00.000Z' },
    favorites: ['json-formatter', 'word-counter'],
    history: [{ toolId: 'json-formatter', lastUsedAt: '2026-12-02T09:00:00.000Z', useCount: 5 }],
    presets: [
      { id: 'p1', toolId: 'slug-generator', name: 'New', payload: { sep: '_' }, updatedAt: '2026-12-02T08:00:00.000Z' },
      { id: 'p2', toolId: 'meta-tag-generator', name: 'SEO', payload: { title: 'Hi' }, updatedAt: '2026-12-02T08:00:00.000Z' },
    ],
  };

  const { merged, conflicts } = mergeSnapshots(local, remote);
  assert.equal(conflicts, 2);
  assert.equal(merged.preferences.theme, 'light');
  assert.equal(merged.preferences.locale, 'fr');
  assert.equal(merged.favorites.length, 3);
  assert.equal(merged.history[0].useCount, 5);
  assert.equal(merged.presets.length, 2);
  assert.equal(merged.presets.find((p) => p.id === 'p1')?.name, 'New');
});

test('validateSnapshot rejects malformed backup payloads', () => {
  assert.throws(() => validateSnapshot(null));
  assert.throws(() => validateSnapshot({}));
  const valid = validateSnapshot({ schemaVersion: 1, favorites: ['a', 'a', 42] });
  assert.deepEqual(valid.favorites, ['a']);
});
