// PT (physical therapy) module. Runs inside the hub (with onBack) and as its own app (without).
// Screens: sets → pick exercises → guided walkthrough → log. BRD §8a.
import { useEffect, useState } from 'react';
import { complete, savePtPick, watchPtPhotos, watchPtPicks } from '@work-ouch/cloud';
import { localIsoDay } from '@work-ouch/core';
import { ModuleHeader, useCompletions, useRemoveWithUndo, useSession } from '@work-ouch/shell';
import { SETS, defaultPick, setById } from '../domain/library';
import { PickScreen } from './PickScreen';
import { WalkScreen } from './WalkScreen';
import './pt.css';

type Screen = { name: 'home' } | { name: 'pick'; setId: string } | { name: 'walk'; setId: string; ids: string[] };

export function PtHome({ onBack }: { onBack?: () => void }) {
  const { user, groupId } = useSession();
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [picks, setPicks] = useState<Record<string, string[]>>({});
  useEffect(() => watchPtPicks(groupId, setPicks), [groupId]);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  useEffect(() => watchPtPhotos(groupId, setPhotos), [groupId]);
  useEffect(() => { window.scrollTo(0, 0); }, [screen]);

  const items = useCompletions().filter((c) => c.module === 'pt');
  const { remove, toast } = useRemoveWithUndo();
  const home = () => setScreen({ name: 'home' });

  if (screen.name === 'pick') {
    const set = setById(screen.setId)!;
    return (
      <PickScreen
        set={set}
        initial={picks[set.id] ?? defaultPick(set)}
        photos={photos}
        onBack={home}
        onStart={(ids) => {
          savePtPick(groupId, set.id, ids, Date.now());
          setScreen({ name: 'walk', setId: set.id, ids });
        }}
      />
    );
  }
  if (screen.name === 'walk') {
    return <WalkScreen set={setById(screen.setId)!} ids={screen.ids} photos={photos} onExit={home} />;
  }

  return (
    <>
      <ModuleHeader module="pt" onBack={onBack} />
      <main>
        <p className="muted">Pick a set, choose the exercises you want today, and the app walks you through them. Knee programs from your saved reels and Knee Ability Zero: not a medical prescription.</p>
        <h2 className="section-label">Sets</h2>
        <div className="pt-sets">
          {SETS.map((s) => {
            const n = s.exercises.length;
            const k = (picks[s.id] ?? defaultPick(s)).filter((id) => s.exercises.some((e) => e.id === id)).length;
            return s.waitingFor ? (
              <div className="pt-set waiting" key={s.id}>
                <span className="pt-set-title">{s.title}</span>
                <span className="pt-set-sub">{s.waitingFor}</span>
              </div>
            ) : (
              <button className="pt-set" key={s.id} onClick={() => setScreen({ name: 'pick', setId: s.id })}>
                <span className="pt-set-title">{s.title}</span>
                <span className="pt-set-sub">{n} exercises{k > 0 ? ` · ${k} picked` : ''}</span>
              </button>
            );
          })}
        </div>

        <h2 className="section-label">History</h2>
        {items.length === 0 && <p className="muted">Nothing logged yet.</p>}
        {items.slice(0, 20).map((c) => (
          <div className="row" key={c.id}>
            <div><div className="title">{c.title}</div><div className="sub">{c.date}</div></div>
            <button className="btn secondary" aria-label={`Remove ${c.title} on ${c.date}`} onClick={() => remove(c)}>Remove</button>
          </div>
        ))}
        <button
          className="btn secondary wide"
          style={{ marginTop: 12 }}
          onClick={() => complete(groupId, user.uid, { module: 'pt', date: localIsoDay(new Date()), title: 'PT' })}
        >
          Log PT without the walkthrough
        </button>
      </main>
      {toast}
    </>
  );
}
