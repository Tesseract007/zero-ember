export function SelectionField() {
  return (
    <svg viewBox="0 0 900 800" className="field-svg" aria-hidden="true">
      <defs>
        <linearGradient id="dormant">
          <stop stopColor="var(--field-muted)" stopOpacity="0" />
          <stop offset=".3" stopColor="var(--field-light)" />
          <stop offset="1" stopColor="var(--field-dim)" stopOpacity=".1" />
        </linearGradient>
        <linearGradient id="surface" x1="0" y1="0" x2="1" y2=".2">
          <stop stopColor="var(--plane-light)" />
          <stop offset=".48" stopColor="var(--plane-mid)" />
          <stop offset=".84" stopColor="var(--plane-dark)" />
          <stop offset="1" stopColor="var(--plane-edge)" />
        </linearGradient>
        <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="var(--edge-light)" />
          <stop offset=".25" stopColor="var(--edge-neutral)" />
          <stop offset=".5" stopColor="var(--edge-copper)" />
          <stop offset=".73" stopColor="var(--edge-dark)" />
          <stop offset="1" stopColor="var(--edge-base)" />
        </linearGradient>
        <linearGradient id="heat">
          <stop stopColor="var(--ember)" stopOpacity="0" />
          <stop offset=".45" stopColor="var(--trace-mid)" />
          <stop offset=".58" stopColor="var(--ember-highlight)" />
          <stop offset=".76" stopColor="var(--ember)" />
          <stop offset="1" stopColor="var(--trace-end)" stopOpacity=".22" />
        </linearGradient>
        <radialGradient id="reflection">
          <stop stopColor="var(--reflection)" stopOpacity=".16" />
          <stop offset="1" stopColor="var(--surface-deep)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        className="field-reflection"
        cx="530"
        cy="640"
        rx="210"
        ry="140"
        fill="url(#reflection)"
      />
      <g className="field-distance">
        <g className="field-drift" fill="none" stroke="url(#dormant)">
          <path d="M -30 88 C 175 8 235 23 398 100" strokeWidth="2" opacity="0.2" />
          <path d="M -30 140 C 175 60 235 75 398 152" strokeWidth="3" opacity="0.3" />
          <path d="M -30 200 C 175 120 235 135 398 212" strokeWidth="5" opacity="0.3" />
          <path d="M -30 270 C 175 190 235 205 398 282" strokeWidth="2" opacity="0.4" />
          <path d="M -30 350 C 175 270 235 285 398 362" strokeWidth="4" opacity="0.28" />
          <path d="M -30 430 C 175 350 235 365 398 442" strokeWidth="2" opacity="0.4" />
          <path d="M -30 495 C 175 415 235 430 398 507" strokeWidth="3" opacity="0.27" />
          <path d="M -30 570 C 175 490 235 505 398 582" strokeWidth="5" opacity="0.25" />
          <path d="M -30 650 C 175 570 235 585 398 662" strokeWidth="2" opacity="0.35" />
          <path d="M -30 725 C 175 645 235 660 398 737" strokeWidth="2" opacity="0.18" />
        </g>
      </g>
      <g className="selection-plane">
        <path
          d="M 420 115 Q 445 61 498 42 L 534 51 L 526 670 Q 493 717 437 744 L 401 725 L 410 471 L 435 462 L 437 354 L 414 343 Z"
          fill="var(--plane-shadow)"
          opacity=".7"
          transform="translate(24 12)"
        />
        <path
          d="M 420 115 Q 445 61 498 42 L 491 664 Q 458 709 401 725 L 410 471 L 435 462 L 437 354 L 414 343 Z"
          fill="url(#surface)"
        />
        <path d="M 498 42 L 534 51 L 526 670 L 491 664 Z" fill="url(#edge)" />
        <path
          d="M 401 725 L 437 744 Q 493 717 526 670 L 491 664 Q 455 706 401 725"
          fill="var(--plane-foot)"
        />
        <path d="M 498 43 L 491 664" stroke="var(--plane-rim)" strokeWidth="1.4" opacity=".55" />
        <path
          d="M 424 128 L 419 330 M 414 488 L 407 699"
          stroke="var(--plane-line)"
          opacity=".32"
        />
      </g>
      <g className="field-near">
        <g className="field-selected" fill="none" stroke="url(#heat)" strokeLinecap="round">
          <path
            className="field-secondary"
            d="M -20 287 C 191 213 254 262 427 355 C 531 412 651 291 912 287"
            strokeWidth="3"
          />
          <path d="M 12 436 C 189 352 306 367 432 426 C 562 487 702 408 927 414" strokeWidth="6" />
          <path
            className="field-secondary"
            d="M 11 563 C 178 490 302 458 423 475 C 544 493 656 551 919 532"
            strokeWidth="2"
          />
          <path
            d="M 30 444 C 189 362 303 377 430 436 C 561 497 702 418 927 424"
            strokeWidth="1.25"
            opacity=".7"
          />
        </g>
      </g>
      <g fill="var(--ember-highlight)">
        <path d="M 487 385 l 6 -2 0 5 -6 2 Z" />
        <path d="M 487 448 l 6 1 0 5 -6 -1 Z" />
      </g>
    </svg>
  );
}
