import type { ReactNode } from "react";

// Illustrations, not photographs: each lab gets its own line drawing built from a motif that
// matches its function, varied by a seed from the lab id so no two labs share an image.
// Charcoal line work on warm paper, one orange signal. Viewbox 320 × 200 (16:10).
const W = 320;
const H = 200;
const INK = "#2b2926";
const SOFT = "#a9a196";
const ACCENT = "#d94d12";

type Rng = () => number;
type Draw = (rng: Rng) => ReactNode;

function seeded(text: string): Rng {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}
const r1 = (v: number) => Math.round(v * 10) / 10;
const pick = <T,>(rng: Rng, list: readonly T[]) => list[Math.floor(rng() * list.length)];

type Stroke = {
  fill: string;
  stroke: string;
  strokeWidth: number;
  strokeLinecap: "round";
  strokeLinejoin: "round";
};
const line: Stroke = { fill: "none", stroke: INK, strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" };
const soft: Stroke = { ...line, stroke: SOFT, strokeWidth: 1 };
const signal: Stroke = { ...line, stroke: ACCENT, strokeWidth: 1.8 };

function gear(cx: number, cy: number, r: number, teeth: number, key: string, style: Stroke = line) {
  const points: string[] = [];
  for (let i = 0; i < teeth * 2; i += 1) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r : r + r * 0.18;
    const a2 = a + Math.PI / (teeth * 2);
    points.push(`${r1(cx + rr * Math.cos(a))},${r1(cy + rr * Math.sin(a))}`);
    points.push(`${r1(cx + rr * Math.cos(a2))},${r1(cy + rr * Math.sin(a2))}`);
  }
  return (
    <g key={key}>
      <polygon points={points.join(" ")} {...style} />
      <circle cx={cx} cy={cy} r={r * 0.32} {...style} />
    </g>
  );
}

const motifs: Record<string, Draw> = {
  mechanics: (rng) => {
    const a = 46 + rng() * 10;
    return (
      <>
        {gear(120, 100, a, 12, "g1")}
        {gear(120 + a * 1.75, 100 - a * 0.55, a * 0.6, 9, "g2", signal)}
        {gear(120 + a * 1.6, 100 + a * 0.85, a * 0.42, 7, "g3")}
        <path d={`M40 ${170} H${280} M${60} 164 V176 M${260} 164 V176`} {...soft} />
      </>
    );
  },
  hologram: (rng) => {
    const layers = 3 + Math.floor(rng() * 2);
    return (
      <>
        <path d="M160 180 L118 120 M160 180 L202 120" {...soft} />
        {Array.from({ length: layers }, (_, i) => {
          const y = 120 - i * 22;
          const s = 1 - i * 0.12;
          return (
            <path
              key={i}
              d={`M${160 - 70 * s} ${y} L${160} ${y - 22 * s} L${160 + 70 * s} ${y} L${160} ${y + 22 * s} Z`}
              {...(i === layers - 1 ? signal : line)}
            />
          );
        })}
        <circle cx="160" cy="180" r="4" fill={ACCENT} />
      </>
    );
  },
  immersive: (rng) => {
    const spread = 110 + rng() * 30;
    return (
      <>
        <path d={`M${160 - spread} 60 Q160 20 ${160 + spread} 60 L${160 + spread} 150 Q160 120 ${160 - spread} 150 Z`} {...line} />
        <path d={`M${160 - spread * 0.6} 75 Q160 52 ${160 + spread * 0.6} 75`} {...soft} />
        <circle cx="160" cy="140" r="15" {...line} />
        <path d="M140 172 Q160 152 180 172" {...line} />
        <rect x="146" y="134" width="28" height="10" rx="4" {...signal} />
      </>
    );
  },
  classroom: (rng) => {
    const cols = 3 + Math.floor(rng() * 2);
    const rows = 3;
    return (
      <>
        <rect x="70" y="26" width="180" height="40" {...line} />
        <path d="M86 42 H170 M86 52 H140" {...signal} />
        {Array.from({ length: rows * cols }, (_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const width = 200 / cols - 12;
          return <rect key={i} x={60 + c * (200 / cols)} y={88 + r * 32} width={width} height={14} {...soft} />;
        })}
      </>
    );
  },
  network: (rng) => {
    const layers = [3, 4 + Math.floor(rng() * 2), 4, 2];
    const nodes = layers.map((count, l) =>
      Array.from({ length: count }, (_, i) => ({ x: 60 + l * 66, y: 100 + (i - (count - 1) / 2) * 34 })),
    );
    const hot = Math.floor(rng() * nodes[1].length);
    return (
      <>
        {nodes.slice(0, -1).map((layer, l) =>
          layer.map((a, i) =>
            nodes[l + 1].map((b, j) => (
              <line key={`${l}-${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} {...(l === 0 && j === hot ? signal : soft)} />
            )),
          ),
        )}
        {nodes.flat().map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r="6" {...line} fill="#efebe4" />
        ))}
      </>
    );
  },
  urbanPhysics: (rng) => {
    const heights = Array.from({ length: 5 }, () => 40 + rng() * 70);
    return (
      <>
        <path d="M40 168 H280" {...line} />
        {heights.map((h, i) => (
          <rect key={i} x={56 + i * 44} y={168 - h} width="34" height={h} {...line} />
        ))}
        <path d="M40 70 Q160 -10 280 70" {...soft} strokeDasharray="3 5" />
        <circle cx={90 + rng() * 140} cy="38" r="9" {...signal} />
        <path d="M30 120 Q80 110 110 122 M30 136 Q90 126 130 140" {...soft} />
      </>
    );
  },
  meeting: (rng) => {
    const seats = 6 + Math.floor(rng() * 3);
    return (
      <>
        <ellipse cx="160" cy="104" rx="70" ry="36" {...line} />
        {Array.from({ length: seats }, (_, i) => {
          const a = (i / seats) * Math.PI * 2;
          return <circle key={i} cx={r1(160 + 92 * Math.cos(a))} cy={r1(104 + 54 * Math.sin(a))} r="9" {...(i === 0 ? signal : line)} />;
        })}
        <path d="M136 98 H184 M146 110 H174" {...soft} />
      </>
    );
  },
  smartCity: (rng) => {
    const cells = [] as ReactNode[];
    for (let x = 0; x < 6; x += 1)
      for (let y = 0; y < 4; y += 1) {
        if (rng() < 0.2) continue;
        cells.push(<rect key={`${x}-${y}`} x={44 + x * 40} y={30 + y * 38} width="30" height="28" {...soft} />);
      }
    return (
      <>
        {cells}
        <path d="M30 100 H290 M164 20 V184" {...line} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <circle cx={70 + i * 90 + rng() * 20} cy={64 + rng() * 80} r="5" fill={ACCENT} />
          </g>
        ))}
        <circle cx="164" cy="100" r="12" {...signal} />
      </>
    );
  },
  urbanData: (rng) => (
    <>
      <path d="M40 40 L130 30 L180 60 L280 46 L268 160 L60 170 Z" {...line} />
      <path d="M40 100 Q120 80 180 110 T280 100" {...soft} />
      {Array.from({ length: 7 }, (_, i) => {
        const h = 16 + rng() * 60;
        return <rect key={i} x={84 + i * 24} y={156 - h} width="10" height={h} {...(i === 3 ? signal : line)} />;
      })}
    </>
  ),
  vehicle: (rng) => {
    const lane = 120 + rng() * 40;
    return (
      <>
        <path d="M40 184 L130 40 M280 184 L190 40" {...line} />
        <path d="M160 180 V160 M160 140 V120 M160 100 V84 M160 70 V58" {...soft} />
        <rect x={lane - 20} y="120" width="40" height="52" rx="10" {...line} />
        <path d={`M${lane - 14} 120 L${lane - 40} 60 L${lane + 40} 60 L${lane + 14} 120`} {...signal} strokeDasharray="4 4" />
      </>
    );
  },
  spaceRobot: (rng) => (
    <>
      <ellipse cx="200" cy="80" rx="96" ry={28 + rng() * 10} {...soft} transform="rotate(-12 200 80)" />
      <rect x="226" y="36" width="26" height="18" {...line} />
      <path d="M216 45 H196 M262 45 H282" {...line} />
      <path d="M70 180 L96 120 L150 100 L176 120" {...line} />
      <circle cx="96" cy="120" r="6" {...line} />
      <circle cx="150" cy="100" r="6" {...line} />
      <path d="M176 120 l10 -8 M176 120 l12 6" {...signal} />
      <rect x="50" y="176" width="44" height="8" {...line} />
    </>
  ),
  oceanRobot: (rng) => {
    const depth = 120 + rng() * 20;
    return (
      <>
        <path d="M20 54 Q60 44 100 54 T180 54 T260 54 T340 54" {...line} />
        <path d="M20 70 Q60 62 100 70 T180 70 T260 70 T340 70" {...soft} />
        <ellipse cx="160" cy={depth} rx="46" ry="16" {...line} />
        <path d={`M206 ${depth} l16 -10 v20 Z`} {...line} />
        <path d={`M114 ${depth} L60 ${depth + 40}`} {...signal} strokeDasharray="3 5" />
        <path d="M30 186 Q100 170 170 184 T310 180" {...soft} />
      </>
    );
  },
  production: (rng) => {
    const boxes = 4 + Math.floor(rng() * 2);
    return (
      <>
        <path d="M30 150 H290 M30 162 H290" {...line} />
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx={40 + i * 30} cy="156" r="4" {...soft} />
        ))}
        {Array.from({ length: boxes }, (_, i) => (
          <rect key={i} x={46 + i * 50} y="124" width="26" height="26" {...(i === 2 ? signal : line)} />
        ))}
        <path d="M232 40 V70 L200 96 L174 108" {...line} />
        <rect x="216" y="30" width="32" height="12" {...line} />
        <circle cx="200" cy="96" r="6" {...line} />
      </>
    );
  },
  embedded: (rng) => {
    const pins = 6;
    return (
      <>
        <rect x="120" y="70" width="80" height="80" rx="4" {...line} />
        <rect x="140" y="90" width="40" height="40" {...signal} />
        {Array.from({ length: pins }, (_, i) => (
          <g key={i}>
            <path d={`M${128 + i * 13} 70 V58 M${128 + i * 13} 150 V162 M120 ${78 + i * 13} H108 M200 ${78 + i * 13} H212`} {...line} />
          </g>
        ))}
        {[24, 40, 56].map((r, i) => (
          <path key={i} d={`M${244} ${60 - r * 0.2} a${r} ${r} 0 0 1 ${r * 0.6} ${r * 0.8}`} {...soft} transform={`translate(${rng() * 6} 0)`} />
        ))}
        <path d="M60 110 H108 M212 110 H270" {...soft} />
      </>
    );
  },
  processControl: (rng) => {
    const level = 0.3 + rng() * 0.5;
    return (
      <>
        <rect x="50" y="50" width="60" height="110" rx="6" {...line} />
        <rect x="50" y={50 + 110 * (1 - level)} width="60" height={110 * level} fill="#e3ddd3" />
        <path d="M110 80 H170 V140 H240" {...line} />
        <path d="M150 74 l20 12 l-20 12 Z M150 98 l20 -12" {...line} />
        <circle cx="250" cy="70" r="28" {...line} />
        <path d={`M250 70 L${r1(250 + 22 * Math.cos(-Math.PI * (0.2 + level)))} ${r1(70 + 22 * Math.sin(-Math.PI * (0.2 + level)))}`} {...signal} />
        <path d="M240 140 H290" {...signal} />
      </>
    );
  },
  coast: (rng) => (
    <>
      {Array.from({ length: 5 }, (_, i) => (
        <path key={i} d={`M${20 + i * 10} 190 C ${80 + i * 14} ${130 - i * 18}, ${140 + rng() * 30} ${90 - i * 10}, ${300 - i * 6} ${30 + i * 8}`} {...(i === 2 ? line : soft)} />
      ))}
      <path d="M200 120 v-24 M192 104 h16" {...signal} />
      <circle cx="200" cy="124" r="6" {...signal} />
      <rect x="44" y="30" width="60" height="44" {...soft} />
      <path d="M52 62 L66 48 L80 56 L96 40" {...line} />
    </>
  ),
  waves: (rng) => {
    const amp = 10 + rng() * 10;
    return (
      <>
        {[60, 100, 140].map((y, i) => (
          <path key={y} d={`M20 ${y} Q60 ${y - amp} 100 ${y} T180 ${y} T260 ${y} T340 ${y}`} {...(i === 1 ? signal : line)} />
        ))}
        <path d="M60 178 H140 M128 170 l12 8 l-12 8 M260 30 V70 M252 60 l8 10 l8 -10" {...soft} />
      </>
    );
  },
  oceanEnergy: (rng) => {
    const angle = rng() * 60;
    return (
      <>
        <path d="M20 150 Q60 136 100 150 T180 150 T260 150 T340 150" {...line} />
        <path d="M200 150 V64" {...line} />
        <g transform={`rotate(${angle} 200 64)`}>
          <path d="M200 64 L200 22 M200 64 L236 84 M200 64 L164 84" {...signal} />
        </g>
        <circle cx="200" cy="64" r="5" {...line} />
        <path d="M60 176 H170" {...soft} />
      </>
    );
  },
  port: (rng) => {
    const stacks = Array.from({ length: 4 }, () => 1 + Math.floor(rng() * 3));
    return (
      <>
        <path d="M30 170 H290" {...line} />
        {stacks.map((count, i) =>
          Array.from({ length: count }, (_, j) => (
            <rect key={`${i}-${j}`} x={44 + i * 44} y={150 - j * 20} width="40" height="18" {...(i === 1 && j === 0 ? signal : line)} />
          )),
        )}
        <path d="M232 170 V40 H300 M232 40 H200 M244 40 V60 M244 60 h12 v10 h-12 Z" {...line} />
        <path d="M244 40 L232 56" {...soft} />
      </>
    );
  },
  mobility: (rng) => (
    <>
      <path d="M20 90 H300 M20 120 H300 M140 20 V190 M180 20 V190" {...line} />
      <path d="M20 105 H130 M190 105 H300 M160 20 V80 M160 130 V190" {...soft} strokeDasharray="6 6" />
      <circle cx="160" cy="105" r="10" {...signal} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={40 + i * 80 + rng() * 20} y={i % 2 ? 108 : 94} width="20" height="10" rx="3" {...line} />
      ))}
    </>
  ),
  rail: (rng) => (
    <>
      <path d="M60 190 L150 40 M260 190 L170 40" {...line} />
      {Array.from({ length: 7 }, (_, i) => {
        const t = i / 7;
        const y = 190 - t * 150;
        const half = 100 - t * 90;
        return <path key={i} d={`M${160 - half} ${y} H${160 + half}`} {...soft} />;
      })}
      <rect x={128 + rng() * 6} y="58" width="58" height="46" rx="10" {...line} />
      <path d="M140 92 h8 M170 92 h8 M136 70 H182" {...signal} />
    </>
  ),
  security: (rng) => {
    const bits = Array.from({ length: 24 }, () => (rng() < 0.5 ? "0" : "1"));
    return (
      <>
        <path d="M160 28 L218 48 V100 Q218 150 160 176 Q102 150 102 100 V48 Z" {...line} />
        <rect x="140" y="96" width="40" height="34" rx="4" {...signal} />
        <path d="M148 96 V84 a12 12 0 0 1 24 0 V96" {...signal} />
        {bits.map((b, i) => (
          <text key={i} x={i % 2 ? 250 + (i % 3) * 14 : 30 + (i % 3) * 14} y={40 + Math.floor(i / 2) * 12} fontSize="9" fill={SOFT} fontFamily="monospace">
            {b}
          </text>
        ))}
      </>
    );
  },
  circular: (rng) => {
    const turn = rng() * 120;
    return (
      <g transform={`rotate(${turn} 160 100)`}>
        {[0, 120, 240].map((a, i) => (
          <g key={a} transform={`rotate(${a} 160 100)`}>
            <path d="M160 40 A60 60 0 0 1 212 70" {...(i === 0 ? signal : line)} />
            <path d="M212 70 l-12 -2 M212 70 l-2 -12" {...(i === 0 ? signal : line)} />
          </g>
        ))}
        <circle cx="160" cy="100" r="18" {...soft} />
      </g>
    );
  },
  workshop: (rng) => (
    <>
      <path d="M40 120 H280 M60 120 V180 M260 120 V180" {...line} />
      <rect x="80" y="86" width="50" height="34" {...line} />
      <path d={`M150 120 V${70 + rng() * 10} H210 V120`} {...line} />
      <path d="M170 100 h20" {...signal} />
      <path d="M232 40 l20 20 M226 46 l12 -12 M80 50 h30 v8 h-30 Z" {...soft} />
    </>
  ),
  library: (rng) => (
    <>
      <path d="M40 40 H150 V180 H40 Z M40 86 H150 M40 132 H150" {...line} />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={46 + (i % 6) * 17} y={46 + Math.floor(i / 6) * 46 + rng() * 4} width="10" height="36" {...soft} />
      ))}
      <rect x="190" y="70" width="80" height="90" {...line} />
      <path d="M200 92 H260 M230 92 V120" {...line} />
      <path d="M220 140 h20" {...signal} />
    </>
  ),
  cafe: (rng) => (
    <>
      {[0, 1].map((i) => {
        const x = 100 + i * 120 + rng() * 10;
        return (
          <g key={i}>
            <ellipse cx={x} cy="120" rx="44" ry="14" {...line} />
            <path d={`M${x} 134 V180 M${x - 20} 180 H${x + 20}`} {...line} />
          </g>
        );
      })}
      <path d="M150 70 h26 v22 a13 13 0 0 1 -26 0 Z M176 76 h6 a6 6 0 0 1 0 12 h-6" {...signal} />
      <path d="M156 60 q4 -8 0 -16 M168 60 q4 -8 0 -16" {...soft} />
    </>
  ),
  lounge: (rng) => (
    <>
      <path d="M50 150 V110 Q50 96 64 96 H170 Q184 96 184 110 V150 Z M50 126 H184" {...line} />
      <path d="M240 60 V170 M222 170 H258" {...line} />
      <path d={`M220 60 L240 ${30 + rng() * 6} L260 60 Z`} {...signal} />
      <path d="M30 176 H290" {...soft} />
    </>
  ),
};

// Function-specific motif for every lab id in data/labs.ts.
const labMotifs: Record<string, keyof typeof motifs> = {
  "precision-mechanics-lab": "mechanics",
  "hologram-printing-lab": "hologram",
  "hologram-exhibition-room": "hologram",
  "immersive-technology-center": "immersive",
  "classroom-e103": "classroom",
  "classroom-e501": "classroom",
  "classroom-e502": "classroom",
  "classroom-e503": "classroom",
  "classroom-e504": "classroom",
  "human-centered-ai-lab": "network",
  "edge-physical-ai-lab": "network",
  "ai-big-data-lab": "network",
  "urban-physics-lab": "urbanPhysics",
  "research-lab": "meeting",
  "smart-city-lab": "smartCity",
  "digital-twin-lab": "urbanData",
  "automated-vehicles-lab": "vehicle",
  "space-ocean-robotics-lab": "spaceRobot",
  "ocean-robotics-lab": "oceanRobot",
  "industrial-production-line-lab": "production",
  "embedded-iot-process-lab": "embedded",
  "process-control-industrial-network-lab": "processControl",
  "ocean-monitoring-planning-energy-lab": "coast",
  "ocean-physics-lab": "waves",
  "ocean-renewable-energy-lab": "oceanEnergy",
  "smart-port-mobility-rail-lab": "port",
  "smart-mobility-lab": "mobility",
  "rail-systems-lab": "rail",
  "security-lab": "security",
  "security-lab-extra": "security",
  "circular-economy-lab": "circular",
  "isc-open-lab": "workshop",
  "open-lab-prototyping-library": "library",
  "meeting-station-cafe": "cafe",
  "innovation-lounge": "lounge",
};

export function LabIllustration({
  id,
  room,
  title,
  className,
}: {
  id: string;
  room: string;
  title: string;
  className?: string;
}) {
  const rng = seeded(id);
  const motif = motifs[labMotifs[id] ?? pick(rng, Object.keys(motifs))];
  const tint = pick(rng, ["#efebe4", "#ece7df", "#f1ede6"]);
  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Minh họa: ${title}`}>
      <rect width={W} height={H} fill={tint} />
      <g opacity="0.5">
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx={20 + i * 35} cy={H - 10} r="0.9" fill={SOFT} />
        ))}
      </g>
      {motif(rng)}
      <text x="14" y="22" fontSize="10" letterSpacing="1" fill={INK} fontFamily="var(--font-body), sans-serif">
        {room.replace(/\s/g, "")}
      </text>
    </svg>
  );
}
