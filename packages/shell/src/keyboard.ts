// Keeps the page still when the phone's keyboard opens. On iPhone, Safari centers a focused field
// above the keyboard by scrolling the whole page, which threw screens far down on every edit (Paul,
// 2026-12-27). So we hide the field's real place from Safari while it decides, then scroll only as
// far as needed to keep it above the keyboard. AuthGate turns this on for every app.
import { useEffect } from 'react';

/** Room kept between the field and the keyboard, px. */
const GAP = 16;
const NOT_TYPED = new Set(['checkbox', 'radio', 'range', 'button', 'submit', 'file', 'color']);

function typedField(t: EventTarget | null): HTMLElement | null {
  if (t instanceof HTMLTextAreaElement) return t;
  return t instanceof HTMLInputElement && !NOT_TYPED.has(t.type) ? t : null;
}

export function useSteadyKeyboard(): void {
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv || navigator.maxTouchPoints === 0) return;
    const check = () => {
      const el = typedField(document.activeElement);
      if (!el) return;
      const hidden = el.getBoundingClientRect().bottom + GAP - (vv.offsetTop + vv.height);
      if (hidden > 0) window.scrollBy(0, hidden);
    };
    const onFocus = (ev: FocusEvent) => {
      const el = typedField(ev.target);
      if (!el) return;
      el.style.transform = 'translateY(-2000px)';
      requestAnimationFrame(() => {
        el.style.transform = '';
        // The keyboard may already be open, going from one field to the next.
        requestAnimationFrame(check);
      });
    };
    document.addEventListener('focusin', onFocus);
    vv.addEventListener('resize', check);
    return () => { document.removeEventListener('focusin', onFocus); vv.removeEventListener('resize', check); };
  }, []);
}
