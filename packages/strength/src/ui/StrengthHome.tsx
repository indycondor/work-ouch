// Strength module (BRD): pick focus, length, level and Home/Gym; Start lays out the workout in
// blocks; walk through them one block at a time; Save logs it to the hub calendar.
// Runs inside the hub (with onBack) and as its own app (without).
import { useEffect, useState } from 'react';
import { localIsoDay } from '@work-ouch/core';
import { useSession } from '@work-ouch/shell';
import { buildWorkout } from '../domain/build';
import { begin, newRun } from '../domain/run';
import { saveWorkout } from '../services/completionService';
import { useActiveRun, useMaxes, useSetup } from './hooks';
import { unlockSound } from './sound';
import { SetupScreen } from './SetupScreen';
import { LayoutScreen } from './LayoutScreen';
import { BlockScreen } from './BlockScreen';
import { FinishScreen } from './FinishScreen';
import { MaxesScreen } from './MaxesScreen';
import { MaxSheet } from './Overlays';
import './strength.css';

export function StrengthHome({ onBack }: { onBack?: () => void }) {
  const { user, groupId } = useSession();
  const [setup, saveSetup] = useSetup();
  const [maxes, setMax] = useMaxes();
  const [run, setRun] = useActiveRun();
  const [finishing, setFinishing] = useState(false);
  const [screen, setScreen] = useState<'setup' | 'maxes'>('setup');
  const [editing, setEditing] = useState<string | null>(null);
  useEffect(() => { window.scrollTo(0, 0); }, [screen, run?.block, finishing]);

  const editMax = (id: string) => setEditing(id);
  const sheet = editing && (
    <MaxSheet
      exerciseId={editing}
      current={maxes[editing]?.lb}
      onSave={(lb) => { setMax(editing, lb); setEditing(null); }}
      onClose={() => setEditing(null)}
    />
  );

  let body;
  if (run && finishing) {
    body = (
      <FinishScreen
        run={run}
        onSave={() => { saveWorkout(groupId, user.uid, run, (id) => maxes[id]?.lb, localIsoDay(new Date()), Date.now()); setRun(null); setFinishing(false); }}
        onBackToWorkout={() => setFinishing(false)}
        onDiscard={() => { setRun(null); setFinishing(false); }}
      />
    );
  } else if (run && run.block === null) {
    body = (
      <LayoutScreen
        workout={run.workout}
        onBack={() => setRun(null)}
        onShuffle={() => setRun(newRun(buildWorkout(run.workout.setup, Math.random)))}
        onBegin={() => { unlockSound(); setRun(begin(run, Date.now())); }}
      />
    );
  } else if (run) {
    body = <BlockScreen run={run} maxes={maxes} onChange={setRun} onEditMax={editMax} onSetMax={(id, lb) => setMax(id, lb)} onFinish={() => setFinishing(true)} />;
  } else if (screen === 'maxes') {
    body = <MaxesScreen maxes={maxes} onBack={() => setScreen('setup')} onEdit={editMax} />;
  } else {
    body = (
      <SetupScreen
        setup={setup}
        onChange={saveSetup}
        onBack={onBack}
        onStart={(s) => { saveSetup(s); setRun(newRun(buildWorkout(s, Math.random))); }}
        onMaxes={() => setScreen('maxes')}
      />
    );
  }
  return <div className="st-app">{body}{sheet}</div>;
}
