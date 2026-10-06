export function SelectionField() {
  return (
    <svg viewBox="0 0 900 800" className="field-svg" aria-hidden="true">
      <defs>
        <linearGradient id="field-distance" x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="var(--field-light)" stopOpacity="0" />
          <stop offset=".55" stopColor="var(--field-light)" stopOpacity=".5" />
          <stop offset="1" stopColor="var(--field-light)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="selection-face" x1=".15" y1="1" x2=".85" y2="0">
          <stop stopColor="var(--plane-dark)" />
          <stop offset=".55" stopColor="var(--plane-mid)" />
          <stop offset=".88" stopColor="var(--plane-light)" />
          <stop offset="1" stopColor="var(--plane-dark)" />
        </linearGradient>
        <linearGradient id="selection-cut" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="var(--plane-dark)" />
          <stop offset=".65" stopColor="var(--edge-neutral)" />
          <stop offset=".93" stopColor="var(--edge-copper)" />
          <stop offset="1" stopColor="var(--edge-dark)" />
        </linearGradient>
        <linearGradient id="selection-trace">
          <stop stopColor="var(--ember)" stopOpacity="0" />
          <stop offset=".42" stopColor="var(--trace-mid)" stopOpacity=".5" />
          <stop offset=".65" stopColor="var(--ember-highlight)" />
          <stop offset="1" stopColor="var(--ember)" stopOpacity=".12" />
        </linearGradient>
        <radialGradient id="selection-ground">
          <stop stopColor="var(--surface-black)" stopOpacity=".8" />
          <stop offset="1" stopColor="var(--surface-black)" stopOpacity="0" />
        </radialGradient>
        <filter id="distance-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>
      <ellipse
        cx="548"
        cy="626"
        rx="260"
        ry="98"
        fill="url(#selection-ground)"
        transform="rotate(-14 548 626)"
      />
      <g className="field-distance" fill="none" stroke="url(#field-distance)">
        <g className="field-drift" filter="url(#distance-soft)" strokeWidth="2">
          <path d="M 76 152 C 310 57 581 123 821 313" />
          <path d="M 22 240 C 283 136 540 204 796 331" />
          <path d="M -26 668 C 215 561 553 394 778 345" />
        </g>
        <path d="M -18 340 C 214 244 463 246 779 345" strokeWidth="1" opacity=".5" />
        <path d="M -20 595 C 227 391 462 340 779 345" strokeWidth="1.5" opacity=".55" />
      </g>
      <g className="selection-plane">
        <path
          d="M 366 153 Q 542 165 765 279 L 547 676 Q 393 637 252 545 Z"
          fill="var(--plane-shadow)"
          transform="translate(18 9)"
          opacity=".6"
        />
        <path
          d="M 350 145 Q 534 149 755 275 L 564 423 Q 460 367 310 372 Z"
          fill="url(#selection-face)"
        />
        <path
          d="M 350 145 Q 534 149 755 275 L 765 287 Q 548 169 361 160 Z"
          fill="var(--plane-light)"
          opacity=".4"
        />
        <path
          d="M 310 372 Q 460 367 564 423 L 571 436 Q 459 388 306 386 Z"
          fill="url(#selection-cut)"
        />
        <path d="M 755 275 L 765 287 L 571 436 L 564 423 Z" fill="var(--plane-foot)" />
        <path d="M 366 172 Q 537 178 718 274" stroke="var(--plane-rim)" opacity=".2" fill="none" />
      </g>
      <g className="field-near">
        <g className="field-selected" fill="none" stroke="url(#selection-trace)">
          <path
            d="M -30 559 C 149 425 327 322 474 408 Q 516 436 568 432 C 678 421 752 535 921 495"
            strokeWidth="3.2"
          />
          <path
            d="M -30 571 C 149 437 327 334 474 417 Q 516 445 568 441 C 678 430 752 544 921 504"
            strokeWidth=".85"
            opacity=".65"
          />
        </g>
      </g>
      <g className="selection-lower">
        <path
          d="M 306 397 Q 449 396 562 450 L 520 658 Q 405 605 260 530 Z"
          fill="url(#selection-face)"
        />
        <path d="M 562 450 L 571 462 L 531 672 L 520 658 Z" fill="url(#selection-cut)" />
        <path
          d="M 260 530 Q 405 605 520 658 L 531 672 Q 386 626 252 545 Z"
          fill="var(--plane-foot)"
        />
        <path
          d="M 307 397 Q 450 396 562 450"
          fill="none"
          stroke="var(--ember)"
          strokeWidth="1"
          opacity=".4"
        />
      </g>
      <path d="M 562 425 L 568 428" stroke="var(--ember-highlight)" strokeWidth="2" opacity=".7" />
    </svg>
  );
}
