/* Textile glyph animations for devotee metric tiles.
   All motion is CSS so they run without React re-renders. */

const S = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Active Devotees: a group of people connected by threads */
export function PeopleThread() {
  return (
    <svg viewBox="0 0 140 72" className="h-[72px] w-[140px]">
      <circle cx="36" cy="22" r="8" {...S} strokeOpacity={0.4} />
      <circle cx="70" cy="18" r="10" {...S} />
      <circle cx="104" cy="22" r="8" {...S} strokeOpacity={0.4} />
      <path d="M36 34 C 36 48, 70 48, 70 32" {...S} strokeWidth={2} className="thread-run" />
      <path d="M104 34 C 104 48, 70 48, 70 32" {...S} strokeWidth={2} className="thread-run" />
      <path d="M24 56 L46 56" {...S} strokeDasharray="1 5" />
      <path d="M94 56 L116 56" {...S} strokeDasharray="1 5" />
    </svg>
  );
}

/** ECS Donors: a heart being sewn with a running stitch */
export function HeartStitch() {
  const heartPath = "M70 58 C 40 42, 24 22, 42 14 C 56 8, 68 20, 70 28 C 72 20, 84 8, 98 14 C 116 22, 100 42, 70 58";
  return (
    <svg viewBox="0 0 140 72" className="h-[72px] w-[140px]">
      <path d={heartPath} {...S} strokeOpacity={0.25} />
      <path d={heartPath} {...S} strokeWidth={2.2} className="arc-draw" />
      <circle cx="70" cy="36" r="3" fill="currentColor" className="check-pulse" />
    </svg>
  );
}

/** Donations: coins/rupee stacking, threads weaving through */
export function CoinWeave() {
  const rows = [18, 30, 42, 54];
  return (
    <svg viewBox="0 0 140 72" className="h-[72px] w-[140px]">
      {rows.map((y, i) => (
        <g key={y}>
          <ellipse cx={50 + i * 12} cy={y} rx="18" ry="6" {...S} strokeOpacity={0.3} />
          <path
            d={`M${32 + i * 12} ${y} Q ${70} ${y + (i % 2 ? 8 : -8)}, ${108 - i * 12} ${y}`}
            {...S}
            strokeWidth={1.8}
            className="arc-draw"
            style={{ animationDelay: `${i * 0.4}s` }}
          />
        </g>
      ))}
    </svg>
  );
}

/** Married: two rings interlocking, slowly rotating */
export function RingsGlyph() {
  return (
    <svg viewBox="0 0 140 72" className="h-[72px] w-[140px]">
      <g className="spin-slow" style={{ animationDuration: "30s" }}>
        <circle cx="58" cy="36" r="20" {...S} strokeWidth={2} />
        <circle cx="82" cy="36" r="20" {...S} strokeWidth={2} />
      </g>
      <circle cx="70" cy="36" r="3" fill="currentColor" opacity={0.4} />
      <path d="M16 56 L36 56" {...S} strokeDasharray="1 5" />
      <path d="M104 56 L124 56" {...S} strokeDasharray="1 5" />
    </svg>
  );
}

/** Chanting: mala beads in a circle with a running thread */
export function MalaGlyph() {
  const beads = Array.from({ length: 12 }, (_, i) => {
    const angle = (i * 30 - 90) * (Math.PI / 180);
    return { cx: 70 + 24 * Math.cos(angle), cy: 36 + 24 * Math.sin(angle) };
  });
  return (
    <svg viewBox="0 0 140 72" className="h-[72px] w-[140px]">
      <circle cx="70" cy="36" r="24" {...S} strokeOpacity={0.2} />
      {beads.map((b, i) => (
        <circle
          key={i}
          cx={b.cx}
          cy={b.cy}
          r="3"
          fill="currentColor"
          className="check-pulse"
          style={{ animationDelay: `${i * 0.3}s` }}
        />
      ))}
      <circle cx="70" cy="60" r="4" {...S} strokeWidth={2} />
    </svg>
  );
}

/** Location: a map pin with radiating waves */
export function PinWave() {
  return (
    <svg viewBox="0 0 140 72" className="h-[72px] w-[140px]">
      <path d="M70 58 L70 42 C 70 24, 50 16, 50 32 C 50 40, 70 58, 70 58 C 70 58, 90 40, 90 32 C 90 16, 70 24, 70 42" {...S} strokeWidth={2} />
      <circle cx="70" cy="32" r="5" {...S} />
      {[16, 24, 32].map((r, i) => (
        <circle
          key={r}
          cx="70"
          cy="36"
          r={r}
          {...S}
          strokeOpacity={0.15}
          className="check-pulse"
          style={{ animationDelay: `${i * 0.6}s` }}
        />
      ))}
    </svg>
  );
}
