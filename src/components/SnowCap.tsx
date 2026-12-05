/** Sneeuwrand bovenop een kaart (Feestdagen-editie). Moet in een relatief gepositioneerde, afgeronde kaart staan. */
export default function SnowCap() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 180 14"
      preserveAspectRatio="none"
      className="pointer-events-none absolute left-0 top-0 z-20 h-3.5 w-full"
    >
      <path
        d="M0 0 H180 V6 Q172 14 160 7 Q146 15 132 7 Q118 14 104 6 Q90 15 76 7 Q62 14 48 6 Q34 15 22 7 Q10 13 0 6Z"
        fill="#fff"
      />
    </svg>
  );
}
