/* A small, consistent line-icon set (1.5px strokes, 24px grid). */
type P = { className?: string };
const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export const Chevron = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M9 5l7 7-7 7" />
  </svg>
);
export const ArrowRight = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);
export const Check = ({ className }: P) => (
  <svg {...base} className={className} strokeWidth={1.8}>
    <path d="M4.5 12.5l4.5 4.5L19.5 6.5" />
  </svg>
);
export const Info = ({ className }: P) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 7.5v.5" />
  </svg>
);
/** A car seen from the side: real assets. */
export const Car = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M3 15.5V13l2-4.5A2 2 0 0 1 6.8 7.3h10.4a2 2 0 0 1 1.8 1.2L21 13v2.5a1 1 0 0 1-1 1h-1.5" />
    <path d="M5.5 16.5H4a1 1 0 0 1-1-1M9 16.5h6" />
    <circle cx="7.2" cy="16.5" r="1.8" />
    <circle cx="16.8" cy="16.5" r="1.8" />
    <path d="M3.5 12.5h17" />
  </svg>
);
/** Linked blocks: a shared, ordered record. */
export const Blocks = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="3" y="9" width="6" height="6" rx="1" />
    <rect x="15" y="9" width="6" height="6" rx="1" />
    <rect x="9" y="3" width="6" height="6" rx="1" />
    <path d="M9 12h6M12 9v0" />
  </svg>
);
/** Several people: co-ownership. */
export const People = ({ className }: P) => (
  <svg {...base} className={className}>
    <circle cx="9" cy="8" r="3" />
    <path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5" />
    <circle cx="17" cy="9" r="2.4" />
    <path d="M15.8 14.6c2.3.2 4 1.6 4.7 4.4" />
  </svg>
);
