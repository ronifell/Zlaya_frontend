/**
 * Decorative dreamy scenery (cloud + sleeping baby + crescent moon + stars)
 * placed in the bottom-right of the chat area to mirror the reference design.
 * Purely visual — no interaction.
 */
export function DreamScene({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none select-none ${className}`} aria-hidden="true">
      <svg viewBox="0 0 320 200" width="100%" height="100%">
        {/* Stars */}
        <g fill="#A78BFA" opacity="0.55">
          <path d="M32 30l1.5 4 4 1.5-4 1.5L32 41l-1.5-4L26.5 35.5l4-1.5z" />
          <path d="M250 18l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" />
          <path d="M70 80l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" />
          <path d="M285 70l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" />
          <circle cx="55" cy="55" r="1.5" />
          <circle cx="120" cy="22" r="1.2" />
          <circle cx="190" cy="40" r="1.2" />
          <circle cx="225" cy="90" r="1.2" />
        </g>

        {/* Crescent moon */}
        <g className="float-slow">
          <path
            d="M225 60a22 22 0 1 0 12 28 18 18 0 0 1-12-28z"
            fill="#FCD34D"
            opacity="0.9"
          />
          <circle cx="221" cy="62" r="1.2" fill="#FFFFFF" opacity="0.7" />
        </g>

        {/* Cloud */}
        <g>
          <path
            d="M80 150c-14 0-22-10-22-20s10-18 22-18c2-12 14-22 28-22s26 10 28 22c14 0 24 10 24 20s-10 22-26 22H80z"
            fill="#FFFFFF"
            opacity="0.95"
          />
          <path
            d="M58 150c-2 6 2 12 10 12h150c8 0 12-6 10-12H58z"
            fill="#EDE3F8"
            opacity="0.7"
          />
          {/* Sleeping baby */}
          <g transform="translate(120 110)">
            <ellipse cx="20" cy="22" rx="22" ry="14" fill="#F5EFFB" />
            <circle cx="20" cy="14" r="11" fill="#FBE3D5" />
            <path
              d="M14 14c1 1 3 1 4 0M22 13c1 1 3 1 4 0"
              stroke="#2A1F3D"
              strokeWidth="1.4"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M16 19c1.4 1 3.4 1 4.6 0"
              stroke="#2A1F3D"
              strokeWidth="1.2"
              strokeLinecap="round"
              fill="none"
              opacity="0.7"
            />
            {/* small sleep ZZZ */}
            <text
              x="34"
              y="6"
              fontFamily="Inter, sans-serif"
              fontSize="6"
              fill="#7C5CFF"
              opacity="0.8"
            >
              z z
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}
