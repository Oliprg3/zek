interface BrandLogoProps {
  tone?: 'light' | 'dark';
  showWordmark?: boolean;
  size?: 'sm' | 'md';
}

export function BrandLogo({tone = 'dark', showWordmark = true, size = 'sm'}: BrandLogoProps) {
  const dimension = size === 'md' ? 34 : 28;
  const wordmarkColor = tone === 'light' ? 'text-[#F4F4F1]' : 'text-[#111111]';
  const frameStroke = tone === 'light' ? '#D8D8D2' : '#111111';
  const beamFill = tone === 'light' ? '#F4F4F1' : '#111111';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width={dimension}
        height={dimension}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer chamfered structural steel frame */}
        <path
          d="M2 7L7 2H30V25L25 30H2V7Z"
          stroke={frameStroke}
          strokeWidth="2"
          strokeLinejoin="miter"
        />
        {/* Raw Forge Brass corner splice */}
        <path d="M2 7L7 2H13L2 13V7Z" fill="#C85A17" />
        {/* Mitered Z-beam geometry */}
        <path d="M9 9.5H23V12.5L13.2 20.5H23V23H9V20L18.8 12H9V9.5Z" fill={beamFill} />
      </svg>

      {showWordmark && (
        <span
          className={`font-[family-name:var(--font-display)] font-bold tracking-[-0.03em] whitespace-nowrap ${
            size === 'md' ? 'text-xl' : 'text-[17px]'
          } ${wordmarkColor}`}
        >
          Zekaryas Metal Works
        </span>
      )}
    </span>
  );
}
