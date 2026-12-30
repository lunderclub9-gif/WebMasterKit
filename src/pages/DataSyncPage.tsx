import { useRef, useState } from 'react';
import { Download, RefreshCw, Trash2, Upload } from 'lucide-react';
import type {
  DatabaseDiagnostic,
  SyncMetadata,
  ToolHistoryEntry,
  UserDataSnapshot,
} from '../lib/database/types';
import { validateSnapshot } from '../lib/database/migration';
import { triggerFileDownload } from '../lib/tools/types';
import { getAdConfig } from '../lib/ads/config';

interface DataSyncPageProps {
  diagnostic: DatabaseDiagnostic | null;
  syncMeta: SyncMetadata | null;
  favorites: string[];
  history: ToolHistoryEntry[];
  onExportBackup: () => Promise<UserDataSnapshot>;
  onImportBackup: (snapshot: UserDataSnapshot) => Promise<{ importedFavorites: number; importedPresets: number }>;
  onClearLocal: () => Promise<void>;
  onSyncNow?: () => Promise<{ ok: boolean; message: string }>;
}

export function DataSyncPage({
  diagnostic,
  syncMeta,
  favorites,
  history,
  onExportBackup,
  onImportBackup,
  onClearLocal,
  onSyncNow,
}: DataSyncPageProps) {
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const adConfig = getAdConfig();

  const handleExport = async () => {
    const snap = await onExportBackup();
    triggerFileDownload(JSON.stringify(snap, null, 2), 'webmasterkit-backup.json', 'application/json');
    setFeedback({ kind: 'ok', text: 'Exported your local preferences, favorites, history, and presets to JSON.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_000_000) {
      setFeedback({ kind: 'err', text: 'Backup file exceeds the 1 MB safety limit.' });
      return;
    }
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const valid = validateSnapshot(parsed);
      const res = await onImportBackup(valid);
      setFeedback({
        kind: 'ok',
        text: `Imported ${res.importedFavorites} favorite(s) and ${res.importedPresets} preset(s) safely.`,
      });
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Invalid backup file.',
      });
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleSync = async () => {
    if (!onSyncNow) {
      setFeedback({
        kind: 'ok',
        text: 'Cloud sync is not active in Local mode. Configure VITE_DATABASE_MODE=hybrid and Supabase env vars to enable optional sync.',
      });
      return;
    }
    const res = await onSyncNow();
    setFeedback({ kind: res.ok ? 'ok' : 'err', text: res.message });
  };

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)]">
        Data, Storage & Sync
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
        WebMasterKit runs completely free in Local mode without accounts or external servers. Optional Supabase Cloud and Hybrid modes are supported via environment configuration.
      </p>

      {feedback && (
        <div
          role={feedback.kind === 'err' ? 'alert' : 'status'}
          className={`mt-6 rounded-lg border px-4 py-3 text-xs font-medium ${
            feedback.kind === 'err'
              ? 'border-[var(--status-err)]/40 bg-[var(--status-err-bg)] text-[var(--status-err)]'
              : 'border-[var(--status-ok)]/40 bg-[var(--status-ok-bg)] text-[var(--status-ok)]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">Active Storage Mode</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
              <dt className="text-[var(--text-muted)]">Configured mode</dt>
              <dd className="font-mono text-xs text-[var(--text-primary)]">{diagnostic?.configuredMode ?? 'local'}</dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
              <dt className="text-[var(--text-muted)]">Active mode</dt>
              <dd className="font-mono text-xs text-[var(--text-primary)]">{diagnostic?.activeMode ?? 'local'}</dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
              <dt className="text-[var(--text-muted)]">Storage engine</dt>
              <dd className="font-mono text-xs text-[var(--text-primary)]">{diagnostic?.storageEngine ?? 'indexeddb'}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--text-muted)]">Supabase configured</dt>
              <dd className="font-mono text-xs text-[var(--text-primary)]">
                {diagnostic?.supabaseConfigured ? 'Yes' : 'No (using Local fallback)'}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-[var(--text-muted)]">{diagnostic?.message}</p>
        </section>

        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">Local Records Summary</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
              <dt className="text-[var(--text-muted)]">Saved favorites</dt>
              <dd className="font-mono text-xs tabular-nums text-[var(--text-primary)]">{favorites.length}</dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
              <dt className="text-[var(--text-muted)]">Recently used tools</dt>
              <dd className="font-mono text-xs tabular-nums text-[var(--text-primary)]">{history.length}</dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
              <dt className="text-[var(--text-muted)]">Last cloud sync</dt>
              <dd className="font-mono text-xs text-[var(--text-primary)]">
                {syncMeta?.lastSyncedAt ? new Date(syncMeta.lastSyncedAt).toLocaleString() : 'Never'}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--text-muted)]">Advertising status</dt>
              <dd className="font-mono text-xs text-[var(--text-primary)]">
                {adConfig.adsEnabled ? 'Configured' : 'Disabled (no publisher ID)'}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-[var(--text-muted)]">
            Clearing browser data removes IndexedDB and local preferences unless you export a backup first.
          </p>
        </section>
      </div>

      {/* Actions */}
      <section className="mt-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">Backup, Import & Sync</h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON backup</span>
          </button>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] whitespace-nowrap">
            <Upload className="h-3.5 w-3.5" />
            <span>Import JSON backup</span>
            <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleImportFile} className="sr-only" />
          </label>

          <button
            type="button"
            onClick={handleSync}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] whitespace-nowrap"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Trigger manual sync</span>
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--status-err)]/35 bg-[var(--status-err-bg)] px-4 py-2 text-xs font-medium text-[var(--status-err)] whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear local data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await onClearLocal();
                  setConfirmClear(false);
                  setFeedback({ kind: 'ok', text: 'All local favorites, history, presets, and preferences were cleared.' });
                }}
                className="rounded-lg bg-[var(--status-err)] px-3.5 py-2 text-xs font-semibold text-white"
              >
                Confirm clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-secondary)]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
          Optional Ad-Free Support Status
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          Not activated. Core tools will always stay 100% free regardless of advertising or future optional support. Stripe does not currently support domestic Algerian merchant accounts for CIB or Edahabia cards, so no simulated checkout is included. Any future integration requires server-side payment verification through a verified local provider such as Chargily Pay or SlickPay.
        </p>
      </section>
    </div>
  );
}
