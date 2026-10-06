export function PilotPath() {
  return (
    <svg viewBox="0 0 1320 600" className="engagement-art" aria-hidden="true">
      <defs>
        <linearGradient id="interval-surface" x1=".1" y1="0" x2=".65" y2="1">
          <stop stopColor="var(--pilot-plane-light)" stopOpacity=".65" />
          <stop offset=".36" stopColor="var(--pilot-plane-dark)" stopOpacity=".25" />
          <stop offset=".9" stopColor="var(--surface-black)" stopOpacity=".55" />
          <stop offset="1" stopColor="var(--pilot-plane-light)" stopOpacity=".2" />
        </linearGradient>
        <linearGradient
          id="interval-selected"
          gradientUnits="userSpaceOnUse"
          x1="16"
          y1="366"
          x2="1212"
          y2="235"
        >
          <stop stopColor="var(--pilot-trace-in)" stopOpacity=".25" />
          <stop offset=".25" stopColor="var(--pilot-trace-mid)" />
          <stop offset=".65" stopColor="var(--pilot-trace-out)" />
          <stop offset=".93" stopColor="var(--pilot-trace-mid)" />
          <stop offset="1" stopColor="var(--pilot-trace-end)" />
        </linearGradient>
        <linearGradient id="interval-edge">
          <stop stopColor="var(--pilot-edge-in)" stopOpacity=".15" />
          <stop offset=".7" stopColor="var(--pilot-edge-out)" stopOpacity=".6" />
          <stop offset="1" stopColor="var(--pilot-edge-out)" stopOpacity=".1" />
        </linearGradient>
      </defs>
      <path
        d="M 236 225 L 920 108 L 1100 373 L 407 499 Z"
        fill="var(--surface-black)"
        opacity=".18"
        transform="translate(0 13)"
      />
      <path
        className="interval-surface"
        d="M 236 225 L 920 108 L 1100 373 L 407 499 Z"
        fill="url(#interval-surface)"
      />
      <path
        d="M 407 499 L 1100 373 L 1100 381 L 410 507 Z"
        fill="var(--surface-black)"
        opacity=".45"
      />
      <path
        d="M 236 225 L 920 108"
        fill="none"
        stroke="var(--pilot-plane-light)"
        strokeWidth=".75"
        opacity=".45"
      />
      <path
        d="M 236 225 L 407 499 M 920 108 L 1100 373"
        stroke="url(#interval-edge)"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M 247 240 L 424 502 M 933 110 L 1112 373"
        stroke="var(--pilot-muted)"
        strokeWidth=".7"
        opacity=".2"
      />
      <g className="interval-route" fill="none" stroke="url(#interval-selected)">
        <path
          d="M 16 366 C 116 369 208 271 316 299 C 435 331 470 431 591 361 S 847 218 964 255 Q 1079 306 1212 235"
          strokeWidth="2.4"
        />
        <path
          d="M 16 375 C 116 378 208 280 316 308 C 435 340 470 440 591 370 S 847 227 964 264 Q 1079 315 1212 244"
          strokeWidth=".8"
          opacity=".5"
        />
      </g>
      <g fill="var(--surface-pause)" opacity=".6">
        <path d="M 1089 267 L 1145 257 L 1161 269 L 1105 280 Z" />
        <path d="M 1085 274 L 1141 264 L 1157 276 L 1101 287 Z" opacity=".55" />
        <path d="M 1081 281 L 1137 271 L 1153 283 L 1097 294 Z" opacity=".3" />
      </g>
      <path d="M 1223 215 L 1223 257" stroke="var(--pilot-muted)" strokeWidth="2" />
      <g stroke="var(--pilot-muted)" fill="none" opacity=".24">
        <path d="M 12 419 Q 124 430 178 460 M 12 448 Q 98 469 127 486 M 12 480 L 75 501" />
        <path d="M 170 450 L 185 470 M 121 477 L 135 495 M 70 490 L 81 510" />
      </g>
      <path
        d="M 415 491 L 416 523 M 1168 256 L 1168 286"
        stroke="var(--pilot-muted)"
        opacity=".4"
      />
    </svg>
  );
}
