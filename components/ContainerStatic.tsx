export function ContainerStatic({ number, type }: { number: string; type: string }) {
  return (
    <svg viewBox="0 0 420 240" role="img" aria-label={`Container ${number}, ${type}`} className="h-full w-full">
      <defs>
        <linearGradient id="topFace" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF8A52" />
          <stop offset="1" stopColor="#F4571C" />
        </linearGradient>
        <linearGradient id="sideFace" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4571C" />
          <stop offset="1" stopColor="#D8480F" />
        </linearGradient>
      </defs>
      <ellipse cx="212" cy="206" rx="150" ry="14" fill="currentColor" opacity="0.08" />
      <path d="M92 62 L212 30 L332 62 L212 96 Z" fill="url(#topFace)" />
      <path d="M92 62 L212 96 L212 176 L92 142 Z" fill="url(#sideFace)" />
      <path d="M212 96 L332 62 L332 142 L212 176 Z" fill="#E24E17" />
      {Array.from({ length: 9 }).map((_, i) => (
        <line
          key={i}
          x1={100 + i * 12.5}
          y1={68 + i * 3.9}
          x2={100 + i * 12.5}
          y2={148 + i * 3.9}
          stroke="#B23C0D"
          strokeWidth="1"
          opacity="0.5"
        />
      ))}
      <line x1="272" y1="79" x2="272" y2="159" stroke="#B23C0D" strokeWidth="1.4" opacity="0.65" />
      <line x1="240" y1="105" x2="240" y2="168" stroke="#2A2320" strokeWidth="1.6" opacity="0.5" />
      <line x1="304" y1="93" x2="304" y2="156" stroke="#2A2320" strokeWidth="1.6" opacity="0.5" />
      <text x="104" y="112" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600" fill="#2A1A12">
        {number}
      </text>
      <text x="104" y="126" fontFamily="IBM Plex Mono, monospace" fontSize="7" fill="#2A1A12" opacity="0.75">
        {type} · 32 500 KG
      </text>
    </svg>
  );
}
