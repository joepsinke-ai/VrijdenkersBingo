// Vaste, "willekeurige" verdeling zodat de sneeuw bij elke render hetzelfde is.
const flakes = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 2 + ((i * 5) % 4),
  dur: 11 + ((i * 7) % 9),
  delay: -((i * 13) % 17),
  drift: ((i * 11) % 9) - 4,
  top: (i * 29 + 7) % 96,
}));

/** Zachte sneeuw over het hele scherm. Klikken gaan er dwars doorheen. */
export default function Snow() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[15] overflow-hidden">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              '--dur': `${f.dur}s`,
              '--delay': `${f.delay}s`,
              '--drift': `${f.drift * 6}vw`,
              '--top': `${f.top}%`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
