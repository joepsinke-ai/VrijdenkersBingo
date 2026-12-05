const colors = ['#e3b04b', '#e9605f', '#8fd0e8', '#e3b04b', '#e9605f', '#8fd0e8', '#e3b04b', '#e9605f'];

/** Slinger met lichtjes bovenaan de pagina. Loopt mee met de inhoud. */
export default function Garland() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 44"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 top-0 z-10 h-11 w-full"
    >
      <path d="M-4 4 Q50 40 100 14 T200 12 T300 14 T404 4" fill="none" stroke="#4f7a66" strokeWidth="1.6" />
      {colors.map((color, i) => {
        const x = 24 + i * 50;
        const y = 12 + ((i % 3) - 1) * 6 + 8;
        return (
          <circle
            key={i}
            className="garland-light"
            style={{ '--delay': `${i * 0.35}s` } as React.CSSProperties}
            cx={x}
            cy={y}
            r="3.6"
            fill={color}
          />
        );
      })}
    </svg>
  );
}
