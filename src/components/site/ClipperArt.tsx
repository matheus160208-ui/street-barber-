/**
 * Ilustração conceitual de máquina de corte (silhueta genérica desenhada em SVG).
 * Não representa um equipamento real da barbearia.
 */
export function ClipperArt({ className, id = "clip" }: { className?: string; id?: string }) {
  const teeth = Array.from({ length: 18 }, (_, i) => 34 + i * 7.4);
  const grip = Array.from({ length: 11 }, (_, i) => 262 + i * 14);
  return (
    <svg
      viewBox="0 0 200 560"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b877ff" />
          <stop offset="0.35" stopColor="#8f2cff" stopOpacity="0.2" />
          <stop offset="0.7" stopColor="#8f2cff" stopOpacity="0.1" />
          <stop offset="1" stopColor="#e9d8ff" />
        </linearGradient>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1a1222" />
          <stop offset="0.55" stopColor="#07050a" />
          <stop offset="1" stopColor="#120a1c" />
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g fill={`url(#${id}-body)`} stroke={`url(#${id}-rim)`} strokeWidth="2.2">
        {teeth.map((x) => (
          <rect key={x} x={x} y="6" width="4" height="18" rx="1" />
        ))}
        <rect x="28" y="22" width="144" height="40" rx="5" />
        <path d="M38 66H162C170 66 176 74 174 84L160 440C158 470 140 490 100 490C60 490 42 470 40 440L26 84C24 74 30 66 38 66Z" />
        <rect x="88" y="150" width="24" height="64" rx="12" />
      </g>
      <g stroke="#8f2cff" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round">
        {grip.map((y) => (
          <line key={y} x1="62" y1={y} x2="138" y2={y} />
        ))}
      </g>
      <path
        d="M100 490C100 520 96 540 80 556"
        fill="none"
        stroke={`url(#${id}-rim)`}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect x="48" y="80" width="18" height="360" rx="9" fill={`url(#${id}-shine)`} opacity="0.5" />
    </svg>
  );
}
