// Tests: the three tracked numbers. PImax (sets IMST), PEmax (sets EMST), breath-hold.
import { useSearchParams } from 'react-router-dom';
import { PimaxPage } from '../pimax/PimaxPage';
import { PemaxPage } from './PemaxPage';
import { HoldTestPage } from './HoldTestPage';

const TABS = [
  { id: 'pimax', label: 'PImax' },
  { id: 'pemax', label: 'PEmax' },
  { id: 'hold', label: 'Breath-hold' },
] as const;

export function TestsPage() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t.id === params.get('t'))?.id ?? 'pimax';
  return (
    <>
      <div className="br-seg" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''}
            onClick={() => setParams({ t: t.id }, { replace: true })}>
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'pimax' && <PimaxPage />}
      {tab === 'pemax' && <PemaxPage />}
      {tab === 'hold' && <HoldTestPage />}
    </>
  );
}
