type Props = {
  size?: number;
  className?: string;
};

export function HaruAvatar({ size = 64, className = "" }: Props) {
  const cx = 60;
  const cy = 64;
  const petalR = 40;

  const petals = Array.from({ length: 8 }, (_, i) => {
    const angle = i * 45;
    const rad = (angle * Math.PI) / 180;
    const px = cx + Math.sin(rad) * petalR;
    const py = cy - Math.cos(rad) * petalR;
    return { angle, px, py };
  });

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 128"
      fill="none"
      className={className}
    >
      <defs>
        <radialGradient id="faceGrad" cx="40%" cy="35%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </radialGradient>
        <radialGradient id="petalGrad" cx="50%" cy="30%">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#FCD34D" />
        </radialGradient>
      </defs>

      {/* 花びら */}
      {petals.map(({ angle, px, py }) => (
        <ellipse
          key={angle}
          cx={px}
          cy={py}
          rx="11"
          ry="17"
          fill="url(#petalGrad)"
          stroke="#F59E0B"
          strokeWidth="0.5"
          transform={`rotate(${angle}, ${px}, ${py})`}
        />
      ))}

      {/* 顔の影 */}
      <circle cx={cx} cy={cy + 2} r="34" fill="#F59E0B" opacity="0.3" />

      {/* 顔 */}
      <circle cx={cx} cy={cy} r="34" fill="url(#faceGrad)" />

      {/* ほっぺ */}
      <ellipse cx="42" cy="72" rx="8" ry="5" fill="#FCA5A5" opacity="0.55" />
      <ellipse cx="78" cy="72" rx="8" ry="5" fill="#FCA5A5" opacity="0.55" />

      {/* 目 */}
      <ellipse cx="49" cy="59" rx="4" ry="4.5" fill="#1C1917" />
      <ellipse cx="71" cy="59" rx="4" ry="4.5" fill="#1C1917" />
      {/* 目のハイライト */}
      <circle cx="51" cy="57" r="1.5" fill="white" />
      <circle cx="73" cy="57" r="1.5" fill="white" />

      {/* 笑顔 */}
      <path
        d="M 48 72 Q 60 82 72 72"
        stroke="#92400E"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* 葉っぱ（体のかわり） */}
      <ellipse
        cx="60"
        cy="108"
        rx="14"
        ry="10"
        fill="#6EE7B7"
        stroke="#34D399"
        strokeWidth="1"
      />
      <line
        x1="60"
        y1="98"
        x2="60"
        y2="118"
        stroke="#059669"
        strokeWidth="1.5"
      />
    </svg>
  );
}
