import { useState } from 'react';
import { savePtPhoto } from '@work-ouch/cloud';
import { useSession } from '@work-ouch/shell';
import { allPhotoKeys, type ExerciseSet } from '../domain/library';
import { parsePack } from '../domain/photos';

/** Shown on a set whose photos aren't imported yet: pick the photo pack file once, on any device. */
export function PhotoImport({ set, have }: { set: ExerciseSet; have: Record<string, string> }) {
  const { groupId } = useSession();
  const [msg, setMsg] = useState<string | null>(null);
  const keys = new Set(set.exercises.flatMap((e) => (e.photos ?? []).map((p) => p.key)));
  const missing = [...keys].filter((k) => !have[k]).length;
  if (keys.size === 0 || (missing === 0 && !msg)) return null;

  async function onFile(file: File | undefined) {
    if (!file) return;
    const r = parsePack(await file.text(), allPhotoKeys());
    if (!r.ok) return setMsg(r.error);
    const now = Date.now();
    for (const p of r.photos) savePtPhoto(groupId, p.key, p.mime, p.data, now);
    setMsg(`Added ${r.photos.length} photos.${r.skipped ? ` Skipped ${r.skipped} that didn’t match.` : ''}`);
  }

  return (
    <section className="card pt-import">
      {missing > 0 ? (
        <>
          <p><strong>Photos not added yet.</strong> They come from your own copy of the book and stay private to your account. Add the photo pack once, on any device.</p>
          <label className="btn secondary pt-file">
            Add photo pack…
            <input type="file" accept=".json,application/json" onChange={(e) => void onFile(e.target.files?.[0])} />
          </label>
        </>
      ) : null}
      {msg && <p className="muted" role="status">{msg}</p>}
    </section>
  );
}
