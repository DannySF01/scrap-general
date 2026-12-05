export default function Shield() {
  return (
    <div className="absolute left-1/2 bottom-7 -scale-y-100 -translate-x-1/2 z-30 pointer-events-none">
      <svg
        width="150"
        height="150"
        viewBox="0 0 150 150"
        className="overflow-visible"
      >
        <defs>
          <linearGradient id="shieldEnergy" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#06b6d4" stopOpacity="0.13" />
          </linearGradient>

          <linearGradient id="shieldEdge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0891b2" />
            <stop offset="30%" stopColor="#a5f3fc" />
            <stop offset="50%" stopColor="#ffffff" />
            <stop offset="75%" stopColor="#67e8f9" />
            <stop offset="100%" stopColor="#0891b2" />
          </linearGradient>

          <pattern
            id="shieldHex"
            width="12"
            height="14"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M3 0 H9 L12 7 L9 14 H3 L0 7 Z"
              fill="none"
              stroke="#67e8f9"
              strokeWidth="0.6"
              opacity="0.5"
            />
          </pattern>

          <clipPath id="shieldClip">
            <path d="M8 22 H142 V22 A67 67 0 0 1 8 22 Z" />
          </clipPath>

          <filter id="shieldGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter
            id="strongGlow"
            x="-100%"
            y="-100%"
            width="300%"
            height="300%"
          >
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Energy field */}
        <path
          d="M8 22 A67 67 0 0 0 142 22 L142 22 L8 22 Z"
          fill="url(#shieldEnergy)"
        />

        {/* Hexagonal energy texture */}
        <g clipPath="url(#shieldClip)">
          <rect
            x="0"
            y="15"
            width="150"
            height="90"
            fill="url(#shieldHex)"
            opacity="0.65"
          />
        </g>

        {/* Main curved perimeter */}
        <path
          d="M8 22 A67 67 0 0 0 142 22"
          fill="none"
          stroke="#22d3ee"
          strokeWidth="4"
          opacity="0.45"
          filter="url(#strongGlow)"
        />

        <path
          d="M8 22 A67 67 0 0 0 142 22"
          fill="none"
          stroke="url(#shieldEdge)"
          strokeWidth="2"
          filter="url(#shieldGlow)"
        />

        {/* Upper energy beam */}
        <path
          d="M5 18 H145"
          stroke="#22d3ee"
          strokeWidth="5"
          opacity="0.35"
          filter="url(#strongGlow)"
        />

        <path
          d="M5 18 H145"
          stroke="#cffafe"
          strokeWidth="1.8"
          filter="url(#shieldGlow)"
        />

        {/* Shield energy emitters */}
        {[8, 142].map((x) => (
          <g key={x}>
            <circle cx={x} cy="22" r="5" fill="#22d3ee" opacity="0.4">
              <animate
                attributeName="r"
                values="4;7;4"
                dur="1.5s"
                repeatCount="indefinite"
              />
            </circle>
            <circle
              cx={x}
              cy="22"
              r="2"
              fill="#ecfeff"
              filter="url(#shieldGlow)"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
