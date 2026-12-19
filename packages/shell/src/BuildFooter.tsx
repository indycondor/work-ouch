// Small italic build stamp (version, commit, build date) and a Refresh button at the
// bottom of every app. Refresh checks for a newer version, lets it take over, then reloads.
import { useState } from 'react';

declare const __BUILD__: { version: string; commit: string; time: string } | undefined;

const BUILD = typeof __BUILD__ === 'undefined' ? { version: 'dev', commit: '', time: '' } : __BUILD__;

function when(iso: string): string {
  if (!iso) return '';
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

/** Ask the service worker for a newer version; wait briefly for it to take over. */
async function updateApp(): Promise<void> {
  const reg = await navigator.serviceWorker?.getRegistration().catch(() => undefined);
  if (!reg) return;
  await reg.update().catch(() => undefined);
  const next = reg.installing ?? reg.waiting;
  if (!next) return;
  next.postMessage({ type: 'SKIP_WAITING' });
  await new Promise<void>((done) => {
    const t = setTimeout(done, 5000);
    next.addEventListener('statechange', () => {
      if (next.state === 'activated') { clearTimeout(t); done(); }
    });
  });
}

export function BuildFooter() {
  const [busy, setBusy] = useState(false);
  const refresh = async () => {
    setBusy(true);
    await updateApp();
    window.location.reload();
  };
  const parts = [`Version ${BUILD.version}`, BUILD.commit, when(BUILD.time)].filter(Boolean);
  return (
    <footer className="build-footer">
      <em>{parts.join(' · ')}</em>
      <button onClick={() => void refresh()} disabled={busy}>{busy ? 'Refreshing…' : '↻ Refresh'}</button>
    </footer>
  );
}
