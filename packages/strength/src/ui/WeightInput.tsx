// One set's weight box. On iPhone, Safari centers a focused field above the keyboard by scrolling
// the whole page, which threw the workout far down on every edit. So we hide the field's real place
// from Safari while it decides, then scroll only as far as needed to keep the box above the keyboard.
// Tapping shows an empty box with the current weight as a hint, so typing always replaces it.
import { useEffect, useRef, useState } from 'react';

interface Props { label: string; value: string; hint: string; onType: (text: string) => void }

/** Room kept between the box and the keyboard, px. */
const GAP = 16;

function keepAboveKeyboard(el: HTMLElement): void {
  const vv = window.visualViewport;
  if (!vv) return;
  const hidden = el.getBoundingClientRect().bottom + GAP - (vv.offsetTop + vv.height);
  if (hidden > 0) window.scrollBy(0, hidden);
}

export function WeightInput({ label, value, hint, onType }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [typed, setTyped] = useState(false);

  useEffect(() => {
    const el = input.current;
    const vv = window.visualViewport;
    if (!focused || !el || !vv) return;
    // The keyboard opening (or already open, going from one set to the next).
    const check = () => keepAboveKeyboard(el);
    const frame = requestAnimationFrame(() => requestAnimationFrame(check));
    vv.addEventListener('resize', check);
    return () => { cancelAnimationFrame(frame); vv.removeEventListener('resize', check); };
  }, [focused]);

  return (
    <input
      ref={input} inputMode="decimal" enterKeyHint="done" autoComplete="off" aria-label={label}
      placeholder={hint} value={focused ? (typed ? value : '') : value || (hint === '–' ? '' : hint)}
      onFocus={(ev) => {
        const el = ev.currentTarget;
        if (navigator.maxTouchPoints > 0) {
          el.style.transform = 'translateY(-2000px)';
          requestAnimationFrame(() => { el.style.transform = ''; });
        }
        setTyped(false);
        setFocused(true);
      }}
      onBlur={() => setFocused(false)}
      onKeyDown={(ev) => { if (ev.key === 'Enter') ev.currentTarget.blur(); }}
      onChange={(ev) => { setTyped(true); onType(ev.target.value); }}
    />
  );
}
