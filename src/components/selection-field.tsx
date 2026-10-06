export function SelectionField() {
  return (
    <svg viewBox="0 0 900 800" className="field-svg" aria-hidden="true">
      <defs>
        <linearGradient id="field-distance" x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="var(--field-light)" stopOpacity="0" />
          <stop offset=".55" stopColor="var(--field-light)" stopOpacity=".5" />
          <stop offset="1" stopColor="var(--field-light)" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id="selection-face"
          gradientUnits="userSpaceOnUse"
          x1="360"
          y1="130"
          x2="555"
          y2="430"
        >
          <stop stopColor="var(--plane-light)" />
          <stop offset=".24" stopColor="var(--plane-mid)" />
          <stop offset=".71" stopColor="var(--plane-dark)" />
          <stop offset=".96" stopColor="var(--plane-shadow)" />
          <stop offset="1" stopColor="var(--plane-mid)" />
        </linearGradient>
        <linearGradient
          id="selection-lower-face"
          gradientUnits="userSpaceOnUse"
          x1="340"
          y1="396"
          x2="482"
          y2="675"
        >
          <stop stopColor="var(--plane-light)" />
          <stop offset=".16" stopColor="var(--plane-mid)" />
          <stop offset=".65" stopColor="var(--plane-dark)" />
          <stop offset="1" stopColor="var(--plane-shadow)" />
        </linearGradient>
        <linearGradient
          id="selection-cut"
          gradientUnits="userSpaceOnUse"
          x1="306"
          y1="397"
          x2="578"
          y2="450"
        >
          <stop stopColor="var(--plane-dark)" />
          <stop offset=".6" stopColor="var(--edge-neutral)" />
          <stop offset=".88" stopColor="var(--edge-copper)" />
          <stop offset=".94" stopColor="var(--ember-highlight)" />
          <stop offset="1" stopColor="var(--edge-dark)" />
        </linearGradient>
        <linearGradient
          id="selection-trace"
          gradientUnits="userSpaceOnUse"
          x1="60"
          y1="500"
          x2="880"
          y2="485"
        >
          <stop stopColor="var(--ember)" stopOpacity="0" />
          <stop offset=".4" stopColor="var(--trace-mid)" stopOpacity=".7" />
          <stop offset=".62" stopColor="var(--ember-highlight)" />
          <stop offset=".76" stopColor="var(--ember)" stopOpacity=".8" />
          <stop offset="1" stopColor="var(--ember)" stopOpacity=".12" />
        </linearGradient>
        <radialGradient
          id="selection-contact"
          gradientUnits="userSpaceOnUse"
          cx="550"
          cy="443"
          r="115"
          gradientTransform="translate(0 345.54) scale(1 .22)"
        >
          <stop stopColor="var(--reflection)" stopOpacity=".5" />
          <stop offset=".4" stopColor="var(--reflection)" stopOpacity=".16" />
          <stop offset="1" stopColor="var(--reflection)" stopOpacity="0" />
        </radialGradient>
        <clipPath id="selection-lower-clip">
          <path d="M 306 397 Q 449 389 562 450 L 510 678 Q 398 620 248 530 Z" />
        </clipPath>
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
        cy="657"
        rx="240"
        ry="74"
        fill="url(#selection-ground)"
        transform="rotate(-14 548 626)"
      />
      <g className="field-distance" fill="none" stroke="url(#field-distance)">
        <g className="field-drift" filter="url(#distance-soft)" strokeWidth="2">
          <path d="M 114 107 C 358 80 569 172 814 316" />
          <path d="M 8 235 C 285 160 565 255 795 337" />
          <path d="M -60 714 C 238 524 587 371 778 345" />
        </g>
        <path d="M -18 340 C 214 244 463 266 779 345" strokeWidth=".8" opacity=".45" />
        <path d="M -80 640 C 227 391 510 330 779 345" strokeWidth="1.3" opacity=".55" />
      </g>
      <g className="selection-plane">
        <path
          d="M 372 122 Q 545 143 765 279 L 537 696 Q 393 637 240 545 Z"
          fill="var(--plane-shadow)"
          transform="translate(18 9)"
          opacity=".6"
        />
        <path
          d="M 357 110 Q 551 145 755 275 L 564 423 Q 460 359 310 372 Z"
          fill="url(#selection-face)"
        />
        <path
          d="M 357 110 Q 551 145 755 275 L 761 282 Q 548 155 362 119 Z"
          fill="var(--plane-light)"
          opacity=".6"
        />
        <path
          d="M 310 372 Q 460 359 564 423 L 571 436 Q 459 382 306 383 Z"
          fill="url(#selection-cut)"
        />
        <path d="M 755 275 L 765 287 L 571 436 L 564 423 Z" fill="var(--plane-foot)" />
        <path
          d="M 359 113 Q 550 148 752 274"
          stroke="var(--plane-line)"
          strokeWidth=".65"
          opacity=".6"
          fill="none"
        />
        <path d="M 755 277 L 565 425" stroke="var(--plane-line)" strokeWidth=".65" opacity=".4" />
      </g>
      <g className="field-near">
        <g className="field-selected" fill="none" stroke="url(#selection-trace)">
          <path
            d="M -70 599 C 143 431 331 324 474 408 Q 516 436 568 432 C 678 421 750 515 960 477"
            strokeWidth="2.7"
          />
          <path
            d="M -70 611 C 143 443 331 336 474 417 Q 516 445 568 441 C 678 430 750 524 960 486"
            strokeWidth=".7"
            opacity=".5"
          />
        </g>
      </g>
      <g className="selection-lower">
        <path
          d="M 306 397 Q 449 389 562 450 L 510 678 Q 398 620 248 530 Z"
          fill="url(#selection-lower-face)"
        />
        <path d="M 562 450 L 569 460 L 520 690 L 510 678 Z" fill="var(--plane-foot)" />
        <path
          d="M 248 530 Q 398 620 510 678 L 520 690 Q 386 636 240 541 Z"
          fill="var(--plane-shadow)"
        />
        <path
          d="M 312 399 Q 451 394 557 452 L 553 466 Q 447 407 309 407 Z"
          fill="url(#selection-cut)"
          opacity=".38"
        />
        <rect
          x="410"
          y="410"
          width="270"
          height="100"
          fill="url(#selection-contact)"
          clipPath="url(#selection-lower-clip)"
        />
        <path
          d="M 307 397 Q 450 389 562 450"
          fill="none"
          stroke="url(#selection-cut)"
          strokeWidth=".8"
          opacity=".7"
        />
      </g>
      <path d="M 562 425 L 568 428" stroke="var(--ember-highlight)" strokeWidth="2" opacity=".7" />
    </svg>
  );
}
