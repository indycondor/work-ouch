// After a HIIT or UAP workout is logged: the optional 5-minute Downshift (Breathing).
// Paul's rule: offered only after HIIT or UAP, never for Orange Theory.

export function DownshiftOffer({ onStart }: { onStart: () => void }) {
  return (
    <section className="card" style={{ marginTop: 16 }}>
      <h2 style={{ margin: '0 0 4px' }}>🌬️ Cool down?</h2>
      <p className="muted" style={{ margin: '0 0 12px' }}>Optional: a 5-minute downshift (cyclic sighing) to bring your heart rate down.</p>
      <button className="btn wide" onClick={onStart}>Start downshift</button>
    </section>
  );
}
