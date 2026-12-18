// Class strings shared across pages. Utilities live inline everywhere they're
// used once; these are the patterns repeated across files, kept in one place so
// a row on /writing can't drift from a row on /projects.

export const pageTitle =
  "font-serif text-[clamp(2.4rem,7vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.02em] lowercase text-balance text-foreground";

export const tagline = "mt-2 font-mono text-[0.78rem] lowercase text-faint";

export const sectionHead = "mb-4 flex items-baseline justify-between gap-4";

export const sectionLabel =
  "font-serif text-[1.9rem] font-normal leading-[1.1] tracking-[-0.01em] lowercase text-foreground";

export const sectionAll =
  "font-mono text-[0.7rem] lowercase whitespace-nowrap text-accent/80 transition-colors hover:text-accent-hover group";

export const glassCard =
  "rounded-[10px] border border-dashed border-line bg-card p-4 transition-colors duration-300 hover:border-accent/50";

// Single unified matrix container with rounded dashed outer frame and
// non-doubling interior dashed cell dividers.
export const rowGrid =
  "grid grid-cols-1 overflow-hidden rounded-[10px] border border-dashed border-line bg-card/45 sm:grid-cols-2";

// Matrix cell: subtle surface highlight on hover (inner description dashed
// line animates separately via rowDescRule, keeping outer dividers clean).
export const row =
  "group relative flex flex-col border-b border-dashed border-line px-[1.35rem] py-[1.15rem] transition-colors duration-200 last:border-b-0 " +
  "sm:odd:border-r sm:odd:border-dashed sm:odd:border-line sm:only:border-r-0 sm:[&:nth-child(odd):nth-last-child(2)]:border-b-0 " +
  "hover:bg-card";

export const rowHead = "flex items-baseline justify-between gap-4";

export const rowTitle =
  "min-w-0 font-serif text-[1.2rem] font-normal leading-[1.25] tracking-[-0.01em] text-balance text-foreground";

export const rowMeta =
  "shrink-0 font-mono text-[0.7rem] lowercase tabular-nums text-faint";

export const rowDesc = "mt-[0.45rem] text-[0.85rem] leading-relaxed text-muted";

// Inner dashed description rail (matching Experience) with an accent dashed
// overlay that grows downward from top to bottom on card hover.
export const rowDescRule =
  "relative mt-[0.55rem] border-l border-dashed border-line pl-[14px] text-[0.85rem] leading-relaxed text-muted " +
  "before:pointer-events-none before:absolute before:inset-y-0 before:-left-px before:border-l before:border-dashed before:border-accent " +
  "before:[clip-path:inset(0_0_100%_0)] before:transition-[clip-path] before:duration-300 before:ease-out " +
  "hoverable:group-hover:before:[clip-path:inset(0_0_0_0)]";

export const rowQuote =
  "mt-[0.6rem] border-l border-accent pl-[0.8rem] text-[0.85rem] italic text-pretty text-foreground";

export const tags = "mt-auto flex flex-wrap gap-[0.65rem] pt-3";

export const tag = "font-mono text-[0.68rem] lowercase text-accent/55";

export const footer =
  "mt-18 flex flex-wrap justify-between gap-4 border-t border-dashed border-line pt-5 font-mono text-[0.7rem] lowercase text-faint";
