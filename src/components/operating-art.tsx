export function OperatingArt({ description }: { description: string }) {
  return (
    <svg
      className="operating-art"
      viewBox="0 0 940 640"
      role="img"
      aria-labelledby="op-title op-desc"
    >
      <title id="op-title">Considered selection and context-preserving handoff</title>
      <desc id="op-desc">{description}</desc>
      <defs>
        <linearGradient id="op-plane" x1="0" y1="0" x2=".6" y2="1">
          <stop stopColor="var(--review-plane-light)" />
          <stop offset=".8" stopColor="var(--review-plane-dark)" />
          <stop offset="1" stopColor="var(--review-plane-edge)" />
        </linearGradient>
        <radialGradient id="op-contact-shadow">
          <stop stopColor="var(--surface-deep)" stopOpacity=".18" />
          <stop offset="1" stopColor="var(--surface-deep)" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id="op-selection"
          gradientUnits="userSpaceOnUse"
          x1="24"
          y1="194"
          x2="312"
          y2="212"
        >
          <stop stopColor="var(--ember-ink)" stopOpacity=".3" />
          <stop offset=".6" stopColor="var(--ember-ink)" />
          <stop offset="1" stopColor="var(--text-held)" />
        </linearGradient>
      </defs>
      <g className="operating-ground" fill="var(--boundary)">
        <ellipse cx="349" cy="324" rx="105" ry="30" fill="url(#op-contact-shadow)" />
      </g>
      <g className="backlog-lines" fill="none" stroke="var(--backlog-line)" strokeWidth="2">
        <path d="M 24 92 C 146 82 196 149 290 160" />
        <path d="M 24 142 C 167 123 183 167 295 186" />
        <path d="M 24 194 C 151 163 208 199 293 208" />
        <path d="M 24 252 C 142 220 196 230 293 239" />
        <path d="M 24 302 C 155 270 230 244 292 265" />
      </g>
      <g className="decision-plane">
        <path d="M 307 108 Q 364 107 429 143 L 378 204 Q 332 186 291 187 Z" fill="url(#op-plane)" />
        <path
          d="M 291 187 Q 332 186 378 204 L 382 211 Q 332 195 290 195 Z"
          fill="var(--review-edge)"
        />
        <path d="M 291 222 Q 337 218 377 236 L 359 321 Q 312 302 277 278 Z" fill="url(#op-plane)" />
        <path d="M 377 236 L 382 242 L 365 329 L 359 321 Z" fill="var(--review-edge)" />
        <path
          d="M 307 108 Q 364 107 429 143 L 427 147 Q 364 113 307 112 Z"
          fill="var(--review-plane-edge)"
          opacity=".65"
        />
        <path
          d="M 291 222 Q 337 218 377 236"
          fill="none"
          stroke="var(--review-edge)"
          strokeWidth="1"
        />
      </g>
      <g
        className="future-routes"
        fill="none"
        stroke="var(--future-path)"
        strokeWidth="1.6"
        opacity=".25"
      >
        <path d="M 378 210 C 465 213 479 140 595 140 C 719 140 842 176 840 247 C 838 337 630 342 520 422" />
        <path d="M 377 220 C 470 224 480 151 595 151 C 708 151 829 184 829 247 C 827 326 621 333 517 413" />
      </g>
      <path
        className="selected-in"
        pathLength="1"
        d="M 24 194 C 151 163 208 199 293 208 L 312 212"
        fill="none"
        stroke="url(#op-selection)"
        strokeWidth="3.7"
      />
      <path
        className="approval-stop"
        d="M 389 193 V 235"
        fill="none"
        stroke="var(--stop-line)"
        strokeWidth="4"
      />
      <path
        className="follow-route"
        pathLength="1"
        d="M 378 210 C 465 213 479 140 595 140 C 719 140 842 176 840 247"
      />
      <path
        className="context-route"
        pathLength="1"
        d="M 377 220 C 470 224 480 151 595 151 C 708 151 829 184 829 247 C 827 326 621 333 517 413"
      />
      <path className="handoff-route" pathLength="1" d="M 840 247 C 838 337 630 342 520 422" />
      <g className="carried-context" aria-hidden="true">
        <rect x="-10" y="-3" width="20" height="4" rx="2" fill="var(--ember-ink)" />
        <rect x="-10" y="8" width="20" height="2" rx="1" fill="var(--context-path)" />
      </g>
      <g className="hold-routes">
        <path
          className="held-path"
          pathLength="1"
          d="M 291 208 C 287 249 265 272 247 292 L 222 320"
        />
        <path className="review-path" pathLength="1" d="M 291 208 C 300 267 316 314 351 346" />
        <path d="M 210 308 L 234 332" strokeWidth="4" />
        <path d="M 342 337 L 353 349 L 358 333" strokeWidth="2" />
      </g>
      <g className="reply-tip">
        <path
          d="M 524 408 L 517 425 L 536 421"
          fill="none"
          stroke="var(--ember-ink)"
          strokeWidth="3"
        />
      </g>
      <g
        className="drawing-labels"
        fill="var(--diagram-label)"
        fontFamily="Manrope Variable,sans-serif"
        fontSize="17"
      >
        <text x="24" y="49">
          Agreed backlog
        </text>
        <text x="295" y="47">
          Review &amp; client decision
        </text>
        <text className="follow-label" x="569" y="91">
          Approved follow-up
        </text>
        <text
          className="return-label"
          x="803"
          y="255"
          textAnchor="middle"
          transform="translate(0 34)"
        >
          Interested reply
        </text>
      </g>
      <g
        className="hold-labels"
        fill="var(--text-held)"
        fontFamily="Manrope Variable,sans-serif"
        fontSize="16"
      >
        <text x="106" y="354">
          Opt-out: excluded
        </text>
        <text x="240" y="389">
          Unclear: human review
        </text>
      </g>
      <g
        className="quiet-label"
        fill="var(--diagram-label)"
        fontFamily="Manrope Variable,sans-serif"
        fontSize="15"
      >
        <text x="409" y="259">
          Hold for approval
        </text>
        <path d="M 24 500 H 187" stroke="var(--boundary)" />
        <text x="24" y="532">
          One record. A considered decision.
        </text>
      </g>
    </svg>
  );
}
