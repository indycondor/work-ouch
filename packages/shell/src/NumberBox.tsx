// A number box for weights and reps. Tapping shows it empty with the current value as a hint, so
// typing always replaces it; leaving without typing keeps the value, and backspace clears it.
import { useState } from 'react';

interface Props {
  label: string;
  value: string;
  /** Shown while there's no value. */
  hint: string;
  onType: (text: string) => void;
  inputMode?: 'decimal' | 'numeric';
}

export function NumberBox({ label, value, hint, onType, inputMode = 'decimal' }: Props) {
  const [focused, setFocused] = useState(false);
  /** What was typed since the tap; null until something is. */
  const [draft, setDraft] = useState<string | null>(null);
  const type = (text: string) => { setDraft(text); onType(text); };
  return (
    <input
      inputMode={inputMode} enterKeyHint="done" autoComplete="off" aria-label={label}
      placeholder={draft === null ? value || hint : hint} value={focused ? draft ?? '' : value}
      onFocus={() => { setDraft(null); setFocused(true); }}
      onBlur={() => { setFocused(false); setDraft(null); }}
      onKeyDown={(ev) => {
        if (ev.key === 'Enter') ev.currentTarget.blur();
        else if (ev.key === 'Backspace' && draft === null) type('');
      }}
      onChange={(ev) => type(ev.target.value)}
    />
  );
}
