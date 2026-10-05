export function PilotPath() {
  return (
    <svg viewBox="0 0 1200 310" className="pilot-art" aria-hidden="true">
      <defs>
        <linearGradient id="pilot-surface" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--pilot-plane-light)" />
          <stop offset="1" stopColor="var(--pilot-plane-dark)" />
        </linearGradient>
        <linearGradient id="pilot-trace">
          <stop stopColor="var(--pilot-trace-dim)" stopOpacity="0" />
          <stop offset=".12" stopColor="var(--pilot-trace-in)" />
          <stop offset=".5" stopColor="var(--pilot-trace-mid)" />
          <stop offset=".9" stopColor="var(--pilot-trace-out)" />
          <stop offset="1" stopColor="var(--pilot-trace-end)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        className="pilot-envelope"
        d="M 240 90 C 510 46 758 42 1013 66 L 1000 230 C 729 281 492 286 227 254 Z"
        fill="url(#pilot-surface)"
        opacity=".22"
      />
      <g className="pilot-boundaries">
        <path
          d="M 190 94 Q 211 73 240 68 L 227 254 Q 203 275 174 279 Z"
          fill="url(#pilot-surface)"
        />
        <path d="M 240 68 L 251 75 L 238 260 L 227 254 Z" fill="var(--pilot-edge-in)" />
        <path
          d="M 968 73 Q 987 53 1013 50 L 1000 230 Q 980 251 951 257 Z"
          fill="url(#pilot-surface)"
        />
        <path d="M 1013 50 L 1025 57 L 1012 237 L 1000 230 Z" fill="var(--pilot-edge-out)" />
      </g>
      <g fill="none" stroke="url(#pilot-trace)">
        <path
          d="M -40 195 C 145 243 241 116 398 162 S 650 212 780 132 S 994 148 1260 142"
          strokeWidth="3"
        />
        <path
          d="M -40 207 C 145 255 241 128 398 174 S 650 224 780 144 S 994 160 1260 154"
          strokeWidth="1.3"
        />
      </g>
      <g className="pilot-carried" fill="var(--pilot-marker)">
        <rect x="-9" y="-3" width="18" height="3" rx="1" />
        <rect x="-9" y="5" width="18" height="1.5" rx=".75" />
      </g>
      <g stroke="var(--pilot-marker)" strokeWidth="1.3" fill="none">
        <path d="M 278 153 L 278 68" />
        <path d="M 600 185 L 600 280" />
        <path d="M 929 124 L 929 34" />
      </g>
    </svg>
  );
}
