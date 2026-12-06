import type {BlueprintVariant} from '../data/workshopData.ts';

interface BlueprintProps {
  variant: BlueprintVariant;
  className?: string;
}

export function HeroWorkshopSchematic() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[2px] border border-[#2D2D29] bg-[#111111] p-5 text-[#F4F4F1]">
      <svg
        viewBox="0 0 640 440"
        className="h-full w-full"
        role="img"
        aria-label="Architectural elevation drawing of a custom fabricated sliding steel gate and structural canopy by Zekaryas General Metal Works"
      >
        <defs>
          <pattern id="cad-grid-sm" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(216,216,210,0.06)" strokeWidth="1" />
          </pattern>
          <pattern id="cad-grid-lg" width="100" height="100" patternUnits="userSpaceOnUse">
            <rect width="100" height="100" fill="url(#cad-grid-sm)" />
            <path d="M 100 0 L 0 0 0 100" fill="none" stroke="rgba(216,216,210,0.12)" strokeWidth="1" />
          </pattern>
        </defs>

        <rect width="640" height="440" fill="url(#cad-grid-lg)" />

        {/* Ground datum line */}
        <line x1="36" y1="364" x2="604" y2="364" stroke="#6E6E66" strokeWidth="2" />
        <line x1="36" y1="370" x2="604" y2="370" stroke="rgba(216,216,210,0.2)" strokeWidth="1" strokeDasharray="6 6" />

        {/* Structural Canopy & Truss Overhang */}
        <polygon
          points="72,118 568,94 568,128 72,128"
          fill="rgba(200,90,23,0.14)"
          stroke="#C85A17"
          strokeWidth="1.75"
        />
        <line x1="120" y1="128" x2="170" y2="113" stroke="#C85A17" strokeWidth="1.2" />
        <line x1="170" y1="113" x2="220" y2="128" stroke="#C85A17" strokeWidth="1.2" />
        <line x1="220" y1="128" x2="270" y2="108" stroke="#C85A17" strokeWidth="1.2" />
        <line x1="270" y1="108" x2="320" y2="128" stroke="#C85A17" strokeWidth="1.2" />
        <line x1="320" y1="128" x2="370" y2="103" stroke="#C85A17" strokeWidth="1.2" />
        <line x1="370" y1="103" x2="420" y2="128" stroke="#C85A17" strokeWidth="1.2" />
        <line x1="420" y1="128" x2="470" y2="99" stroke="#C85A17" strokeWidth="1.2" />
        <line x1="470" y1="99" x2="520" y2="128" stroke="#C85A17" strokeWidth="1.2" />

        {/* Left & Right Steel Columns */}
        <rect x="76" y="128" width="22" height="236" fill="#1C1C1A" stroke="#A8A8A0" strokeWidth="1.75" />
        <rect x="542" y="128" width="22" height="236" fill="#1C1C1A" stroke="#A8A8A0" strokeWidth="1.75" />
        {/* Base Plates */}
        <rect x="68" y="356" width="38" height="8" fill="#2A2A26" stroke="#F4F4F1" strokeWidth="1.2" />
        <rect x="534" y="356" width="38" height="8" fill="#2A2A26" stroke="#F4F4F1" strokeWidth="1.2" />

        {/* Main Sliding Gate Frame */}
        <rect x="106" y="168" width="340" height="190" fill="rgba(17,17,17,0.78)" stroke="#F4F4F1" strokeWidth="2.4" />
        <rect x="114" y="176" width="324" height="174" fill="none" stroke="#6E6E66" strokeWidth="1.2" />

        {/* Vertical Architectural Steel Bars */}
        {Array.from({length: 17}).map((_, i) => {
          const x = 132 + i * 18;
          return (
            <line
              key={x}
              x1={x}
              y1="176"
              x2={x}
              y2="350"
              stroke={i % 4 === 0 ? '#D8D8D2' : 'rgba(216,216,210,0.4)'}
              strokeWidth={i % 4 === 0 ? '2' : '1.25'}
            />
          );
        })}

        {/* Horizontal Privacy / Structural Mid-Rail */}
        <rect x="114" y="294" width="324" height="56" fill="rgba(28,28,26,0.92)" stroke="#A8A8A0" strokeWidth="1.5" />
        <line x1="114" y1="322" x2="438" y2="322" stroke="rgba(216,216,210,0.3)" strokeWidth="1" />

        {/* Integrated Pedestrian Wicket Gate */}
        <rect x="454" y="168" width="80" height="190" fill="rgba(17,17,17,0.85)" stroke="#F4F4F1" strokeWidth="2.2" />
        <rect x="462" y="176" width="64" height="174" fill="none" stroke="#C85A17" strokeWidth="1.2" />
        <line x1="478" y1="176" x2="478" y2="350" stroke="rgba(216,216,210,0.4)" strokeWidth="1.2" />
        <line x1="494" y1="176" x2="494" y2="350" stroke="rgba(216,216,210,0.4)" strokeWidth="1.2" />
        <line x1="510" y1="176" x2="510" y2="350" stroke="rgba(216,216,210,0.4)" strokeWidth="1.2" />
        <rect x="464" y="256" width="9" height="26" fill="#C85A17" />

        {/* Track Rollers */}
        <circle cx="144" cy="360" r="5" fill="#C85A17" />
        <circle cx="408" cy="360" r="5" fill="#C85A17" />

        {/* Dimension Callout Lines */}
        <g stroke="#C85A17" strokeWidth="1" fill="#F4F4F1" fontFamily="JetBrains Mono, monospace" fontSize="11">
          <line x1="106" y1="64" x2="534" y2="64" />
          <line x1="106" y1="56" x2="106" y2="72" />
          <line x1="534" y1="56" x2="534" y2="72" />
          <rect x="250" y="53" width="140" height="22" fill="#111111" stroke="none" />
          <text x="320" y="68" textAnchor="middle" fill="#F4F4F1" stroke="none">
            SPAN 5,400 MM
          </text>

          <line x1="40" y1="168" x2="40" y2="364" />
          <line x1="33" y1="168" x2="47" y2="168" />
          <line x1="33" y1="364" x2="47" y2="364" />
          <text
            x="28"
            y="266"
            textAnchor="middle"
            transform="rotate(-90 28 266)"
            fill="#F4F4F1"
            stroke="none"
          >
            2,200 MM CLEAR
          </text>
        </g>

        {/* Drawing Title Block */}
        <g fontFamily="JetBrains Mono, monospace">
          <rect x="36" y="388" width="568" height="36" fill="#181816" stroke="#2D2D29" strokeWidth="1" />
          <text x="52" y="410" fontSize="10.5" fill="#D8D8D2" letterSpacing="1">
            ELEVATION 01 — CANTILEVER GATE &amp; TRUSS CANOPY
          </text>
          <text x="588" y="410" fontSize="10.5" fill="#C85A17" textAnchor="end" letterSpacing="1">
            TOLERANCE ±1.5 MM
          </text>
        </g>
      </svg>
    </div>
  );
}

export function MetalworkBlueprint({variant, className = ''}: BlueprintProps) {
  return (
    <div className={`relative w-full overflow-hidden bg-[#141412] ${className}`}>
      <svg viewBox="0 0 480 320" className="h-full w-full" aria-hidden="true">
        <defs>
          <pattern id={`grid-${variant}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(216,216,210,0.08)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="480" height="320" fill={`url(#grid-${variant})`} />

        {variant === 'sliding-gate' && (
          <g>
            <line x1="32" y1="264" x2="448" y2="264" stroke="#6E6E66" strokeWidth="2" />
            <rect x="48" y="88" width="18" height="176" fill="#1C1C1A" stroke="#A8A8A0" strokeWidth="1.5" />
            <rect x="414" y="88" width="18" height="176" fill="#1C1C1A" stroke="#A8A8A0" strokeWidth="1.5" />
            <rect x="74" y="108" width="252" height="150" fill="rgba(17,17,17,0.85)" stroke="#F4F4F1" strokeWidth="2" />
            {Array.from({length: 12}).map((_, idx) => (
              <line
                key={idx}
                x1={92 + idx * 20}
                y1="114"
                x2={92 + idx * 20}
                y2="252"
                stroke="#A8A8A0"
                strokeWidth="1.4"
              />
            ))}
            <rect x="74" y="212" width="252" height="46" fill="#1C1C1A" stroke="#A8A8A0" strokeWidth="1.5" />
            <rect x="334" y="108" width="72" height="150" fill="rgba(17,17,17,0.85)" stroke="#C85A17" strokeWidth="1.8" />
            <rect x="342" y="176" width="8" height="22" fill="#C85A17" />
            <circle cx="104" cy="260" r="4" fill="#C85A17" />
            <circle cx="296" cy="260" r="4" fill="#C85A17" />
            <line x1="74" y1="68" x2="406" y2="68" stroke="#C85A17" strokeWidth="1" />
            <text x="240" y="58" textAnchor="middle" fill="#F4F4F1" fontSize="10.5" fontFamily="JetBrains Mono, monospace" letterSpacing="1">
              5,400 MM CLEAR OPENING
            </text>
          </g>
        )}

        {variant === 'roof-truss' && (
          <g>
            <line x1="32" y1="264" x2="448" y2="264" stroke="#6E6E66" strokeWidth="2" />
            <rect x="52" y="138" width="16" height="126" fill="#1C1C1A" stroke="#A8A8A0" strokeWidth="1.5" />
            <rect x="412" y="138" width="16" height="126" fill="#1C1C1A" stroke="#A8A8A0" strokeWidth="1.5" />
            <polygon points="44,138 240,66 436,138" fill="rgba(200,90,23,0.12)" stroke="#F4F4F1" strokeWidth="2.2" />
            <line x1="240" y1="66" x2="240" y2="138" stroke="#C85A17" strokeWidth="1.6" />
            <line x1="142" y1="102" x2="142" y2="138" stroke="#A8A8A0" strokeWidth="1.3" />
            <line x1="338" y1="102" x2="338" y2="138" stroke="#A8A8A0" strokeWidth="1.3" />
            <line x1="142" y1="102" x2="191" y2="138" stroke="#C85A17" strokeWidth="1.3" />
            <line x1="191" y1="138" x2="240" y2="66" stroke="#C85A17" strokeWidth="1.3" />
            <line x1="240" y1="66" x2="289" y2="138" stroke="#C85A17" strokeWidth="1.3" />
            <line x1="289" y1="138" x2="338" y2="102" stroke="#C85A17" strokeWidth="1.3" />
            <line x1="93" y1="120" x2="142" y2="138" stroke="#A8A8A0" strokeWidth="1.2" />
            <line x1="387" y1="120" x2="338" y2="138" stroke="#A8A8A0" strokeWidth="1.2" />
            <text x="240" y="294" textAnchor="middle" fill="#D8D8D2" fontSize="10.5" fontFamily="JetBrains Mono, monospace" letterSpacing="1">
              14,000 MM CLEAR-SPAN WARREN TRUSS
            </text>
          </g>
        )}

        {variant === 'window-mullion' && (
          <g>
            <rect x="86" y="48" width="308" height="218" fill="rgba(216,216,210,0.06)" stroke="#F4F4F1" strokeWidth="2.4" />
            <rect x="96" y="58" width="288" height="198" fill="none" stroke="#A8A8A0" strokeWidth="1.2" />
            {[168, 240, 312].map((x) => (
              <line key={x} x1={x} y1="58" x2={x} y2="256" stroke="#D8D8D2" strokeWidth="2" />
            ))}
            {[112, 184].map((y) => (
              <line key={y} x1="96" y1={y} x2="384" y2={y} stroke="#D8D8D2" strokeWidth="2" />
            ))}
            <polyline points="96,112 168,148 96,184" fill="none" stroke="#C85A17" strokeWidth="1.2" strokeDasharray="4 4" />
            <polyline points="384,112 312,148 384,184" fill="none" stroke="#C85A17" strokeWidth="1.2" strokeDasharray="4 4" />
            <text x="240" y="294" textAnchor="middle" fill="#D8D8D2" fontSize="10.5" fontFamily="JetBrains Mono, monospace" letterSpacing="1">
              8-BAY STEEL MULLION CASEMENT GRID
            </text>
          </g>
        )}

        {variant === 'steel-staircase' && (
          <g>
            <line x1="48" y1="264" x2="432" y2="264" stroke="#6E6E66" strokeWidth="2" />
            <line x1="298" y1="84" x2="424" y2="84" stroke="#A8A8A0" strokeWidth="3" />
            <line x1="88" y1="264" x2="310" y2="84" stroke="#F4F4F1" strokeWidth="14" strokeLinecap="square" />
            <line x1="88" y1="264" x2="310" y2="84" stroke="#141412" strokeWidth="10" strokeLinecap="square" />
            {Array.from({length: 8}).map((_, i) => {
              const x = 96 + i * 26;
              const y = 248 - i * 22;
              return <rect key={i} x={x} y={y} width="34" height="5" fill="#C85A17" />;
            })}
            <line x1="88" y1="208" x2="310" y2="28" stroke="#D8D8D2" strokeWidth="2.5" />
            <line x1="88" y1="208" x2="88" y2="264" stroke="#A8A8A0" strokeWidth="2" />
            <line x1="199" y1="118" x2="199" y2="174" stroke="#A8A8A0" strokeWidth="2" />
            <line x1="310" y1="28" x2="310" y2="84" stroke="#A8A8A0" strokeWidth="2" />
            <text x="240" y="294" textAnchor="middle" fill="#D8D8D2" fontSize="10.5" fontFamily="JetBrains Mono, monospace" letterSpacing="1">
              C-CHANNEL STRINGER &amp; CHECKER TREADS
            </text>
          </g>
        )}

        {variant === 'security-door' && (
          <g>
            <rect x="132" y="44" width="216" height="222" fill="#1C1C1A" stroke="#F4F4F1" strokeWidth="2.4" />
            <line x1="240" y1="48" x2="240" y2="264" stroke="#A8A8A0" strokeWidth="2" />
            <rect x="148" y="64" width="76" height="84" fill="rgba(200,90,23,0.1)" stroke="#6E6E66" strokeWidth="1.5" />
            <rect x="256" y="64" width="76" height="84" fill="rgba(200,90,23,0.1)" stroke="#6E6E66" strokeWidth="1.5" />
            <rect x="148" y="164" width="76" height="84" fill="rgba(17,17,17,0.9)" stroke="#6E6E66" strokeWidth="1.5" />
            <rect x="256" y="164" width="76" height="84" fill="rgba(17,17,17,0.9)" stroke="#6E6E66" strokeWidth="1.5" />
            {[74, 134, 194, 240].map((y) => (
              <g key={y}>
                <rect x="128" y={y} width="8" height="14" fill="#C85A17" />
                <rect x="344" y={y} width="8" height="14" fill="#C85A17" />
              </g>
            ))}
            <rect x="224" y="148" width="10" height="28" fill="#C85A17" />
            <text x="240" y="294" textAnchor="middle" fill="#D8D8D2" fontSize="10.5" fontFamily="JetBrains Mono, monospace" letterSpacing="1">
              DOUBLE-SKIN 2 MM REINFORCED LEAF
            </text>
          </g>
        )}

        {variant === 'industrial-repair' && (
          <g>
            <rect x="92" y="64" width="296" height="196" fill="none" stroke="#A8A8A0" strokeWidth="2" />
            <line x1="92" y1="64" x2="388" y2="260" stroke="rgba(216,216,210,0.25)" strokeWidth="1.2" strokeDasharray="5 5" />
            <line x1="388" y1="64" x2="92" y2="260" stroke="rgba(216,216,210,0.25)" strokeWidth="1.2" strokeDasharray="5 5" />
            <polygon points="92,64 156,64 92,128" fill="rgba(200,90,23,0.24)" stroke="#C85A17" strokeWidth="1.8" />
            <polygon points="388,64 324,64 388,128" fill="rgba(200,90,23,0.24)" stroke="#C85A17" strokeWidth="1.8" />
            <polygon points="92,260 156,260 92,196" fill="rgba(200,90,23,0.24)" stroke="#C85A17" strokeWidth="1.8" />
            <polygon points="388,260 324,260 388,196" fill="rgba(200,90,23,0.24)" stroke="#C85A17" strokeWidth="1.8" />
            {[108, 128].map((x) => (
              <circle key={`l-${x}`} cx={x} cy="80" r="3" fill="#F4F4F1" />
            ))}
            {[352, 372].map((x) => (
              <circle key={`r-${x}`} cx={x} cy="80" r="3" fill="#F4F4F1" />
            ))}
            <text x="240" y="294" textAnchor="middle" fill="#D8D8D2" fontSize="10.5" fontFamily="JetBrains Mono, monospace" letterSpacing="1">
              8 MM GUSSET &amp; E7018 ROOT REINFORCEMENT
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
