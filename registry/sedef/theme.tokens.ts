import { glassFor, materials, textsOnGlass } from "./lib/define-theme"

/** Every value of the theme. */
export interface Tokens {
  light: Record<string, string>
  dark: Record<string, string>
  /** Six groups that are told apart by color. They never mean a status. */
  category: { light: Record<string, string>; dark: Record<string, string> }
  /** Depth, with no line around it: surfaces are told apart by their fill. Each becomes a shadow-* utility. */
  shadows: { light: Record<string, string>; dark: Record<string, string> }
  /**
   * The colors of the shell, in the order the light carries them, and how much of it falls on a plate and on ink. Seen only while something changes.
   * tone-1 to tone-3 say how light the three facets of an agent's tile are, and on-tone is the color of its letter.
   */
  nacre: { light: Record<string, string>; dark: Record<string, string> }
  /** The ground that glass stands on. Seen only in glass. */
  wash: { light: Record<string, string>; dark: Record<string, string> }
  /** How clear glass is: as clear as text on it allows, over anything from the page to a surface in the color of the brand. And the light that catches its rim. */
  glass: { light: Record<string, string>; dark: Record<string, string> }
  /** Lengths and type. Set on :root, so that a brand can override them while the app runs. */
  scale: Record<string, string>
  /** How tight everything stands. Set data-density on the page or on any container. */
  density: Record<Density, Record<string, string>>
}

/** From the tightest to the roomiest. */
export const densities = ["dense", "compact", "cozy", "standard", "comfortable"] as const
/** The names of the five densities. */
export type Density = (typeof densities)[number]

/** Single source for theme values. preview.css and the registry item are generated from it. */
export const tokens: Tokens = {
  light: {
    background: "#fcfcfe",
    foreground: "#14161b",
    primary: "#14161b",
    "primary-foreground": "#ffffff",
    secondary: "#eef0f3",
    "secondary-foreground": "#14161b",
    muted: "#f1f2f5",
    "muted-foreground": "#555a66",
    accent: "#e8eaef",
    "accent-foreground": "#14161b",
    card: "#ffffff",
    "card-foreground": "#14161b",
    popover: "#ffffff",
    "popover-foreground": "#14161b",
    border: "#e3e5ea",
    input: "#858a96",
    brand: "#14161b",
    "brand-foreground": "#ffffff",
    "brand-text": "var(--brand)",
    ring: "#14161b",
    destructive: "#b0302a",
    success: "#17653f",
    warning: "#7d4a00",
    overlay: "rgb(12 15 20 / 0.4)",
    bed: "rgb(28 36 64 / 0.085)",
    "bed-hover": "rgb(28 36 64 / 0.13)",
    plate: "#ffffff",
  },
  dark: {
    background: "#0a0b0d",
    foreground: "#f3f4f7",
    primary: "#f3f4f7",
    "primary-foreground": "#14161b",
    secondary: "#23252b",
    "secondary-foreground": "#f3f4f7",
    muted: "#15161a",
    "muted-foreground": "#b4b9c3",
    accent: "#2e3138",
    "accent-foreground": "#f3f4f7",
    card: "#1b1d22",
    "card-foreground": "#f3f4f7",
    popover: "#222429",
    "popover-foreground": "#f3f4f7",
    border: "#2a2c33",
    input: "#6e737f",
    brand: "#f3f4f7",
    "brand-foreground": "#14161b",
    "brand-text": "var(--brand)",
    ring: "#f3f4f7",
    destructive: "#ff8f82",
    success: "#7fd6a8",
    warning: "#eebb6c",
    overlay: "rgb(0 0 0 / 0.6)",
    bed: "rgb(226 231 245 / 0.11)",
    "bed-hover": "rgb(226 231 245 / 0.17)",
    plate: "#43464f",
  },
  category: {
    light: {
      "category-1": "#005e7d",
      "category-1-surface": "#e2f3fc",
      "category-2": "#31509d",
      "category-2-surface": "#e9f0ff",
      "category-3": "#614092",
      "category-3-surface": "#f2edfd",
      "category-4": "#82326c",
      "category-4-surface": "#fbebf5",
      "category-5": "#006453",
      "category-5-surface": "#e2f5ef",
      "category-6": "#8f2e3d",
      "category-6-surface": "#ffebeb",
    },
    dark: {
      "category-1": "#88d3f7",
      "category-1-surface": "#042b3a",
      "category-2": "#adc7ff",
      "category-2-surface": "#1a263f",
      "category-3": "#d0bafa",
      "category-3-surface": "#2a203b",
      "category-4": "#f0b1da",
      "category-4-surface": "#361c2e",
      "category-5": "#85dbc4",
      "category-5-surface": "#012e25",
      "category-6": "#fcb0b4",
      "category-6-surface": "#3b1b1e",
    },
  },
  shadows: {
    light: {
      raised: "0 1px 2px rgb(20 24 40 / 0.05), 0 8px 24px -12px rgb(20 24 40 / 0.12)",
      lifted: "0 1px 4px rgb(20 24 40 / 0.14), 0 12px 28px -8px rgb(20 24 40 / 0.26)",
      float: "0 2px 6px rgb(20 24 40 / 0.06), 0 20px 48px -12px rgb(20 24 40 / 0.24)",
    },
    dark: {
      raised: "0 1px 2px rgb(0 0 0 / 0.3)",
      lifted: "0 1px 4px rgb(0 0 0 / 0.4), 0 12px 28px -8px rgb(0 0 0 / 0.7)",
      float: "0 2px 6px rgb(0 0 0 / 0.3), 0 24px 56px -12px rgb(0 0 0 / 0.75)",
    },
  },
  nacre: {
    light: {
      "nacre-1": "#c3e4f7",
      "nacre-2": "#dccff5",
      "nacre-3": "#f8d3e1",
      "nacre-on-plate": "0.9",
      "nacre-on-ink": "0.36",
      "tone-1": "0.9",
      "tone-2": "0.835",
      "tone-3": "0.755",
      "on-tone": "#14161b",
    },
    dark: {
      "nacre-1": "#c3e4f7",
      "nacre-2": "#dccff5",
      "nacre-3": "#f8d3e1",
      "nacre-on-plate": "0.22",
      "nacre-on-ink": "0.75",
      "tone-1": "0.89",
      "tone-2": "0.81",
      "tone-3": "0.72",
      "on-tone": "#14161b",
    },
  },
  wash: {
    light: { "wash-1": "#cfe5f1", "wash-2": "#efdcea" },
    dark: { "wash-1": "#1d3643", "wash-2": "#38273a" },
  },
  glass: {
    light: {
      "glass-rim-top": "rgb(255 255 255 / 0.95)",
      "glass-rim-line": "rgb(255 255 255 / 0.5)",
      "glass-rim-edge": "rgb(20 24 40 / 0.1)",
      "glass-rim-glow": "rgb(255 255 255 / 0.6)",
      "glass-shine": "1",
      "glass-touch": "rgb(255 255 255 / 0.7)",
    },
    dark: {
      "glass-rim-top": "rgb(255 255 255 / 0.34)",
      "glass-rim-line": "rgb(255 255 255 / 0.08)",
      "glass-rim-edge": "rgb(0 0 0 / 0.3)",
      "glass-rim-glow": "rgb(255 255 255 / 0.07)",
      "glass-shine": "0.62",
      "glass-touch": "rgb(255 255 255 / 0.16)",
    },
  },
  scale: {
    corner: "1",
    edge: "transparent",
    "edge-invalid": "transparent",
    "edge-focus": "transparent",
    spacing: "0.25rem",
    "text-base": "1rem",
    "text-base--line-height": "calc(1.5 / 1)",
    "text-lg": "1.125rem",
    "text-lg--line-height": "calc(1.75 / 1.125)",
    "text-xl": "1.25rem",
    "text-xl--line-height": "calc(1.75 / 1.25)",
    "text-2xl": "1.5rem",
    "text-2xl--line-height": "calc(2 / 1.5)",
    "text-3xl": "1.875rem",
    "text-3xl--line-height": "calc(2.25 / 1.875)",
    "text-4xl": "2.25rem",
    "text-4xl--line-height": "calc(2.5 / 2.25)",
    "icon-stroke": "2.25",
  },
  density: {
    dense: {
      "control-height": "1.5rem",
      "control-height-sm": "1.5rem",
      "control-height-xs": "1.5rem",
      "control-padding": "0.4375rem",
      "plate-inset": "0.125rem",
      "row-height": "1.5rem",
      "mark-size": "0.875rem",
      "icon-size": "0.875rem",
      "space-item": "0.25rem",
      "space-stack": "0.625rem",
      "space-inset": "0.625rem",
      "space-section": "0.75rem",
      "text-sm": "0.75rem",
      "text-sm--line-height": "calc(1 / 0.75)",
      "text-xs": "0.6875rem",
      "text-xs--line-height": "calc(0.875 / 0.6875)",
    },
    compact: {
      "control-height": "1.75rem",
      "control-height-sm": "1.5rem",
      "control-height-xs": "1.5rem",
      "control-padding": "0.5rem",
      "plate-inset": "0.1875rem",
      "row-height": "1.75rem",
      "mark-size": "0.9375rem",
      "icon-size": "0.9375rem",
      "space-item": "0.375rem",
      "space-stack": "0.75rem",
      "space-inset": "0.875rem",
      "space-section": "1rem",
      "text-sm": "0.75rem",
      "text-sm--line-height": "calc(1.0625 / 0.75)",
      "text-xs": "0.6875rem",
      "text-xs--line-height": "calc(0.9375 / 0.6875)",
    },
    cozy: {
      "control-height": "2rem",
      "control-height-sm": "1.75rem",
      "control-height-xs": "1.5rem",
      "control-padding": "0.625rem",
      "plate-inset": "0.1875rem",
      "row-height": "2.125rem",
      "mark-size": "1rem",
      "icon-size": "1rem",
      "space-item": "0.4375rem",
      "space-stack": "0.875rem",
      "space-inset": "1rem",
      "space-section": "1.25rem",
      "text-sm": "0.8125rem",
      "text-sm--line-height": "calc(1.125 / 0.8125)",
      "text-xs": "0.75rem",
      "text-xs--line-height": "calc(1 / 0.75)",
    },
    standard: {
      "control-height": "2.25rem",
      "control-height-sm": "2rem",
      "control-height-xs": "1.5rem",
      "control-padding": "0.75rem",
      "plate-inset": "0.25rem",
      "row-height": "2.75rem",
      "mark-size": "1.125rem",
      "icon-size": "1rem",
      "space-item": "0.5rem",
      "space-stack": "1rem",
      "space-inset": "1.25rem",
      "space-section": "1.5rem",
      "text-sm": "0.875rem",
      "text-sm--line-height": "calc(1.25 / 0.875)",
      "text-xs": "0.75rem",
      "text-xs--line-height": "calc(1 / 0.75)",
    },
    comfortable: {
      "control-height": "2.75rem",
      "control-height-sm": "2.5rem",
      "control-height-xs": "1.75rem",
      "control-padding": "1rem",
      "plate-inset": "0.3125rem",
      "row-height": "3.5rem",
      "mark-size": "1.25rem",
      "icon-size": "1.125rem",
      "space-item": "0.625rem",
      "space-stack": "1.25rem",
      "space-inset": "1.5rem",
      "space-section": "2rem",
      "text-sm": "0.9375rem",
      "text-sm--line-height": "calc(1.375 / 0.9375)",
      "text-xs": "0.8125rem",
      "text-xs--line-height": "calc(1.125 / 0.8125)",
    },
  },
}
// Glass follows from the colors, as in a theme of your own.
for (const mode of ["light", "dark"] as const)
  Object.assign(tokens.glass[mode], glassFor(tokens[mode], mode === "dark").colors)

/** Geist has no Turkish lira sign, so the system font behind it must supply one. */
export const fonts = {
  "font-sans": '"Geist Variable", "Geist", ui-sans-serif, system-ui, sans-serif',
  "font-mono": '"Geist Mono Variable", "Geist Mono", ui-monospace, monospace',
}

/**
 * Tailwind's rounded-* sizes, all derived from the one radius token, which is half the height of a control times --corner.
 * md is the corner of a plate in its bed, and xl that of a panel around controls: each runs parallel to the lg next to it.
 * pill is for badges and switches. They keep a little of their roundness when everything else is sharp.
 */
export const radiusScale = {
  "radius-sm": "calc(var(--radius) * 0.35)",
  "radius-md": "max(0px, calc(var(--radius) - var(--plate-inset)))",
  "radius-lg": "var(--radius)",
  "radius-xl": "calc(var(--radius) + var(--spacing) * 1.5 * min(1, var(--corner) * 4))",
  "radius-2xl": "calc(var(--radius) * 1.5)",
  "radius-3xl": "calc(var(--radius) * 1.8)",
  "radius-pill": "calc((var(--mark-size) + 0.375rem) / 2 * max(0.35, var(--corner)))",
}

/** CSS as an object, with rules in rules. */
export interface CssRules {
  [selector: string]: string | CssRules
}

/**
 * An agent changed this, and no person has looked yet. A solid bar beside the element that takes no room.
 * Put data-agent-mark="on" or "off" next to the class, and say it in words too.
 */
const agentMark: CssRules = {
  "@layer components": {
    ".agent-mark": { position: "relative" },
    ".agent-mark::before": {
      content: '""',
      position: "absolute",
      "inset-block": "0",
      "inset-inline-start": "calc(var(--spacing) * -2)",
      width: "3px",
      "border-radius": "3px",
      background: "var(--brand)",
      opacity: "0",
      transition: "opacity 200ms",
      "pointer-events": "none",
    },
    '.agent-mark[data-agent-mark="on"]::before': { opacity: "1", "@starting-style": { opacity: "0" } },
    "@media (prefers-reduced-motion: reduce)": {
      ".agent-mark::before": { transition: "none" },
    },
    "@media (forced-colors: active)": {
      ".agent-mark::before": { background: "none", "border-inline-start": "2px solid CanvasText" },
    },
  },
}

/** The light at the edge of glass. */
const rim =
  "inset 0 1px 0 var(--rim-top, transparent), inset 0 0 0 1px var(--rim-line, transparent), 0 0 0 0.5px var(--rim-edge, transparent)"
/** Glass has a thickness, and light gathers in it. */
const glow = "inset 0 0 12px var(--rim-glow, transparent)"
const pass = "750ms cubic-bezier(0.2, 0.8, 0.2, 1)"
/**
 * The light of the shell. It waits outside the surface, passes over it once when something changes, and leaves.
 * - nacre: lib/motion.ts lets it pass when the plate moves.
 * - nacre-toggle: it passes by itself when the element gets or loses data-checked.
 * - nacre-wait: it goes on passing while the element has aria-busy="true" or data-busy.
 * - nacre-ring: a small ring for work that takes long. The light goes round it while it has data-busy, and with data-still as well it stays where it is.
 * Set --nacre to var(--nacre-on-ink) where the surface is dark on light, or light on dark.
 */
const nacre: CssRules = {
  "@layer components": {
    ".nacre, .nacre-toggle, .nacre-wait": { isolation: "isolate", overflow: "hidden" },
    ".nacre::after, .nacre-toggle::after, .nacre-wait::after": {
      content: '""',
      position: "absolute",
      inset: "0",
      "z-index": "-1",
      translate: "-101%",
      background:
        "linear-gradient(100deg, transparent 4%, var(--nacre-1) 32%, var(--nacre-2) 50%, var(--nacre-3) 68%, transparent 96%)",
      opacity: "var(--nacre, var(--nacre-on-plate))",
      "pointer-events": "none",
    },
    ".nacre-toggle::after": { transition: `translate ${pass}` },
    ".nacre-toggle:is([data-checked], [data-indeterminate])::after": { translate: "101%" },
    // When the work is done it stands still, fades, and only then goes away.
    ".nacre-wait::after": {
      display: "none",
      opacity: "0",
      animation: "nacre 1.7s cubic-bezier(0.45, 0.1, 0.5, 0.95) infinite paused",
      transition: "opacity 200ms, display 200ms allow-discrete",
    },
    '.nacre-wait:is([aria-busy="true"], [data-busy])::after': {
      display: "block",
      opacity: "var(--nacre, var(--nacre-on-plate))",
      "animation-play-state": "running",
    },
    // The head of the light is ink, so that it can be seen on every ground, and the shell shines behind it.
    ".nacre-ring": { position: "relative", "border-radius": "50%" },
    ".nacre-ring::before, .nacre-ring::after": {
      content: '""',
      position: "absolute",
      inset: "0",
      "border-radius": "50%",
      mask: "radial-gradient(farthest-side, transparent calc(100% - 2.5px), black calc(100% - 2px))",
      opacity: "0",
      transition: "opacity 200ms",
    },
    ".nacre-ring::before": { "background-color": "currentColor" },
    ".nacre-ring::after": {
      background:
        "conic-gradient(transparent 8%, var(--nacre-1) 32%, var(--nacre-2) 48%, var(--nacre-3) 62%, currentColor 88%)",
      animation: "nacre-round 1.4s linear infinite paused",
    },
    ".nacre-ring[data-busy]::before": { opacity: "0.12" },
    ".nacre-ring[data-busy]::after": { opacity: "1", "animation-play-state": "running" },
    ".nacre-ring[data-still]::after": { opacity: "0.45", "animation-play-state": "paused" },
    // A plate between two edges. The edge in front leaves first, and the one behind follows.
    ".glide": {
      transition:
        "inset-inline-start 400ms cubic-bezier(0.2, 0.8, 0.2, 1), inset-inline-end 200ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 200ms, background-color 200ms",
      "box-shadow": rim,
    },
    ".glide:is([data-back], [data-unchecked])": { "transition-duration": "200ms, 400ms, 200ms, 200ms" },
    "@media (prefers-reduced-motion: reduce)": {
      ".glide, .nacre-toggle::after": { transition: "none" },
      // The light does not move. While work goes on, it lies still over the whole surface.
      ".nacre-wait::after": { animation: "none", translate: "0", transition: "none" },
      // The ring does not turn. It breathes, and holds its breath when nothing is heard of the work.
      ".nacre-ring::before, .nacre-ring::after": { transition: "none" },
      ".nacre-ring[data-busy]::after": { animation: "nacre-breathe 2s ease-in-out infinite alternate" },
      ".nacre-ring[data-still]::after": { animation: "none" },
    },
    "@media (forced-colors: active)": {
      ".nacre::after, .nacre-toggle::after, .nacre-wait::after": { display: "none" },
    },
  },
  "@keyframes nacre": { to: { translate: "101%" } },
  "@keyframes nacre-round": { to: { rotate: "1turn" } },
  "@keyframes nacre-breathe": { from: { opacity: "0.3" }, to: { opacity: "1" } },
}

const active = ":is(:focus-visible, :has(input:focus-visible), [data-popup-open])"
const sweep = "cubic-bezier(0.2, 0.8, 0.2, 1)"
/**
 * Where somebody writes. At rest it is a bed. While it is in use it is a plate, which comes in from the side where the words begin, and rises.
 * Set --well to another color where the plate must stay a little of a bed, because something lies in it.
 */
const well: CssRules = {
  "@layer components": {
    ".well": {
      border: "1px solid var(--edge)",
      outline: "none",
      // The front of the plate is soft, and leaves the field before it stops.
      background:
        "linear-gradient(to var(--ahead, right), var(--well, var(--plate)) calc(100% - 8rem), transparent) left / 0% 100% no-repeat border-box var(--bed)",
      transition: `background-size 320ms ${sweep}, background-color 200ms, border-color 200ms, box-shadow 320ms, opacity 200ms, color 200ms`,
    },
    ".well:dir(rtl)": { "--ahead": "left", "background-position": "right" },
    ".well:hover": { "background-color": "var(--bed-hover)" },
    '.well:is([aria-invalid="true"], :has([aria-invalid="true"]))': { "border-color": "var(--edge-invalid)" },
    [`.well${active}`]: {
      "background-size": "calc(100% + 8rem) 100%",
      "border-color": "var(--edge-focus)",
      "box-shadow": "0 0 0 1px var(--edge-focus), var(--lifted)",
    },
    "@media (prefers-reduced-motion: reduce)": { ".well": { transition: "none" } },
    "@media (forced-colors: active)": { [`.well${active}`]: { outline: "2px solid Highlight" } },
  },
}

/** Digits that roll. lib/roll.ts lays a column of digits over each one, and the digit itself waits unseen below it. */
const rolling: CssRules = {
  "@layer components": {
    ".rolling": { position: "absolute", left: "0", top: "0", "pointer-events": "none" },
    ".rolling > span": { position: "absolute", overflow: "clip" },
    ".rolling > span::before": {
      content: "attr(data-digits)",
      position: "absolute",
      inset: "0 0 auto",
      "line-height": "var(--line)",
      "text-align": "center",
      "white-space": "pre",
      translate: "0 calc(var(--line) * (var(--at) + 1) * -1)",
    },
  },
  "::highlight(rolling)": { color: "transparent" },
}

/**
 * The mark of a badge: a pearl that is as full as the thing has got. --share says how full, from 0% to 100%.
 * With data-cut it has a cut, because something went wrong.
 */
const pearl: CssRules = {
  "@layer components": {
    ".pearl": {
      position: "relative",
      display: "inline-block",
      "flex-shrink": "0",
      width: "0.6875rem",
      height: "0.6875rem",
      "border-radius": "50%",
      background: "conic-gradient(currentColor var(--share), color-mix(in srgb, var(--foreground) 20%, transparent) 0)",
      transition: `--share 420ms ${sweep}, color 200ms`,
    },
    ".pearl::after": {
      content: '""',
      position: "absolute",
      inset: "0",
      margin: "auto",
      width: "62%",
      height: "0.125rem",
      "border-radius": "1px",
      background: "var(--card)",
      scale: "0 1",
      transition: "scale 200ms",
    },
    ".pearl[data-cut]::after": { scale: "1" },
    "@media (prefers-reduced-motion: reduce)": { ".pearl, .pearl::after": { transition: "none" } },
    "@media (forced-colors: active)": { ".pearl": { "forced-color-adjust": "none" } },
  },
}

/** The tones of the shell that an agent can have: chroma and hue. They tell agents apart and never mean a status, so they stay pale. */
export const tones = {
  pearl: [0.008, 255],
  sea: [0.042, 238],
  lagoon: [0.04, 200],
  moss: [0.038, 160],
  shell: [0.032, 85],
  sunset: [0.045, 45],
  rose: [0.042, 5],
  lilac: [0.045, 300],
} as const satisfies Record<string, readonly [number, number]>
/** How much of its chroma each facet has. The darker one, the more. */
export const toneFacets = [0.8, 1.2, 1.6] as const
/** The tile is a window onto the star, seen close. Where the middle of the star lies, and where its facets begin. */
const cuts = [
  ["-14%", "114%", "-67.5deg"],
  ["114%", "114%", "-180deg"],
  ["50%", "132%", "-90deg"],
  ["-32%", "50%", "-22.5deg"],
  ["-14%", "-14%", "0deg"],
  ["114%", "-14%", "135deg"],
  ["50%", "-32%", "67.5deg"],
  ["132%", "50%", "135deg"],
] as const
const facetNames = ["1", "2", "3", "x", "y", "from"].map((name) => `--facet-${name}`)
/**
 * The tile of an agent. With data-tone and data-cut it is cut from the star of Sedef, in flat facets of one tone. Without them it stays as it is.
 * Its facets are known to the browser one by one, so that another tone fades in, and another cut turns.
 */
const facets: CssRules = {
  ...Object.fromEntries(
    facetNames.map((name, index) => [
      `@property ${name}`,
      index < 3
        ? { syntax: '"<color>"', inherits: "false", "initial-value": "transparent" }
        : {
            syntax: index < 5 ? '"<percentage>"' : '"<angle>"',
            inherits: "false",
            "initial-value": index < 5 ? "50%" : "0deg",
          },
    ]),
  ),
  "@layer components": {
    ".facets": {
      // Half a degree between two facets keeps their edge smooth.
      "background-image":
        "repeating-conic-gradient(from var(--facet-from) at var(--facet-x) var(--facet-y), var(--facet-1) 0.25deg 22.25deg, var(--facet-2) 22.75deg 44.75deg, var(--facet-3) 45.25deg 67.25deg, var(--facet-1) 67.75deg)",
      transition: [...facetNames.map((name) => `${name} 320ms ${sweep}`), "background-color 320ms", "color 200ms"].join(
        ", ",
      ),
    },
    ".facets[data-tone]": {
      ...Object.fromEntries(
        toneFacets.map((part, index) => [
          `--facet-${index + 1}`,
          `oklch(var(--tone-${index + 1}) calc(var(--tone-chroma) * ${part}) var(--tone-hue))`,
        ]),
      ),
      "background-color": "oklch(var(--tone-2) var(--tone-chroma) var(--tone-hue))",
      color: "var(--on-tone)",
    },
    ...Object.fromEntries(
      Object.entries(tones).map(([name, [chroma, hue]]) => [
        `.facets[data-tone="${name}"]`,
        { "--tone-chroma": `${chroma}`, "--tone-hue": `${hue}` },
      ]),
    ),
    ...Object.fromEntries(
      cuts.map(([x, y, from], index) => [
        `.facets[data-cut="${index + 1}"]`,
        { "--facet-x": x, "--facet-y": y, "--facet-from": from },
      ]),
    ),
    "@media (prefers-reduced-motion: reduce)": { ".facets": { transition: "none" } },
    "@media (forced-colors: active)": { ".facets": { "background-image": "none" } },
  },
}

const variables = (values: Record<string, string>) =>
  Object.fromEntries(Object.entries(values).map(([name, value]) => [`--${name}`, value]))
/** What is there only on glass. In solid it has no value, and what reads it takes its fallback. */
const onGlass = (color: string) => `color-mix(in srgb, ${color} calc(var(--on-glass) * 100%), transparent)`
const strip = ":is(.floating .veil, .veil.sticky)"
const lensed = "saturate(calc(1.1 * var(--on-glass))) var(--lens) var(--glass-curve)"
const frosted = "blur(10px) saturate(calc(2 * var(--on-glass)))"
/**
 * What floats above the page is the one place where the material shows. Solid is a surface and its shadow.
 * Through glass comes what lies behind it, and light catches its rim. Everything else is always solid.
 * - floating: the surface itself.
 * - veil: a strip that content passes under, at the edge of a floating surface or, with sticky, of anything else. --veil is its color.
 * - knob: what a finger holds. It is solid, and turns to glass while it is held.
 * - pour: a floating surface that comes out of what opens it.
 * - wash: a soft ground in the color of the brand. It only shows in glass, which needs something behind it.
 */
const material: CssRules = {
  "@property --share": { syntax: '"<percentage>"', inherits: "false", "initial-value": "0%" },
  "@property --touch": { syntax: '"<number>"', inherits: "false", "initial-value": "0" },
  '[data-material="solid"]': variables(materials.solid),
  '[data-material="glass"]': variables(materials.glass),
  "@layer components": {
    ".floating": {
      "--floating-opacity": "calc(var(--glass-opacity) * var(--on-glass))",
      "background-color": "color-mix(in srgb, var(--popover) var(--floating-opacity, 100%), transparent)",
      "backdrop-filter": frosted,
      "box-shadow": `${rim}, ${glow}, inset 0 0 0 1px var(--edge), var(--float)`,
    },
    [`.floating, ${strip}`]: Object.fromEntries(
      textsOnGlass.flatMap((name) => [
        [`--floating-${name}`, onGlass(`var(--glass-${name})`)],
        [`--${name}`, `var(--floating-${name}, inherit)`],
      ]),
    ),
    ".floating, .glide": Object.fromEntries(
      ["rim-top", "rim-line", "rim-edge", "rim-glow"].map((name) => [`--${name}`, onGlass(`var(--glass-${name})`)]),
    ),
    // Set by lib/glass.ts, where the browser can bend light.
    ".floating[data-lens]": {
      "--floating-opacity": "calc(var(--glass-tint) * var(--on-glass))",
      "backdrop-filter": lensed,
    },
    ".floating[data-shine]": {
      // With --shine from lib/glass.ts, the light on the rim has a direction.
      "--rim-top": "transparent",
      "--rim-line": "transparent",
      "--rim-glow": "transparent",
      "border-image": "var(--shine)",
      // Light where it is pressed.
      "background-image": `radial-gradient(circle calc(5rem + 14rem * var(--touch)) at var(--touch-at, 50% 50%), color-mix(in srgb, ${onGlass("var(--glass-touch)")} calc(var(--touch) * 100%), transparent), transparent)`,
    },
    // lib/follow.ts moves it instead.
    ".floating.pour[data-pouring]": { animation: "none" },
    // While it is held, a knob is a drop of glass, larger than its track, with the color of the track in it.
    ".knob": {
      transition:
        "inset-inline-start 400ms cubic-bezier(0.2, 0.8, 0.2, 1), inset-inline-end 200ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 200ms, background-color 200ms, scale 300ms cubic-bezier(0.3, 1.5, 0.5, 1), box-shadow 200ms",
    },
    ":active:not([data-disabled]) > .knob[data-shine]": {
      scale: "calc(1 + 0.5 * var(--on-glass)) calc(1 + 0.4 * var(--on-glass))",
      "background-color": "color-mix(in srgb, var(--glass-touch) 25%, transparent) !important",
      "border-image": "var(--shine)",
      "box-shadow": "0 0 0 0.5px var(--rim-edge), var(--raised)",
    },
    ":active:not([data-disabled]) > .knob[data-lens]": { "backdrop-filter": "var(--lens)" },
    // On a layer of its own, so that glass inside it still sees the page.
    [`${strip}::before`]: {
      content: '""',
      position: "absolute",
      inset: "0",
      "z-index": "-1",
      "border-radius": "inherit",
      "--floating-opacity": "calc(var(--glass-opacity) * var(--on-glass))",
      "background-color": "color-mix(in srgb, var(--veil, var(--popover)) var(--floating-opacity, 100%), transparent)",
      "backdrop-filter": frosted,
    },
    [`${strip}[data-lens]::before`]: {
      "--floating-opacity": "calc(var(--glass-tint) * var(--on-glass))",
      "backdrop-filter": lensed,
    },
    [strip]: { position: "relative", isolation: "isolate" },
    // Behind a solid window the page turns to mist in its own color. Glass needs to see it, so there it is only a little darker.
    ".scrim": {
      "background-color":
        "color-mix(in srgb, color-mix(in srgb, var(--background) 56%, transparent) calc(100% - 100% * var(--on-glass, 0)), color-mix(in srgb, var(--overlay) 40%, transparent))",
      "backdrop-filter": "blur(calc(8px - 8px * var(--on-glass, 0)))",
    },
    ".wash": { position: "relative", isolation: "isolate" },
    ".wash::before": {
      content: '""',
      position: "absolute",
      inset: "0",
      "z-index": "-1",
      "border-radius": "inherit",
      background:
        "radial-gradient(60% 70% at 8% 0%, var(--wash-1), transparent 70%), radial-gradient(55% 60% at 0% 100%, var(--wash-2), transparent 72%), radial-gradient(60% 60% at 100% 100%, var(--wash-1), transparent 70%)",
      // Nothing of it in solid, where the surface of what floats is all there.
      opacity: "var(--on-glass, 0)",
      transition: "opacity 200ms",
      "pointer-events": "none",
    },
    "@media (prefers-reduced-motion: reduce)": { ".wash::before, .knob": { transition: "none" } },
    "@media (prefers-reduced-transparency: reduce)": {
      ".floating, .veil, .scrim, .glide, .knob, .wash": variables(materials.solid),
    },
    "@media (prefers-contrast: more)": { ".floating, .veil, .scrim, .glide, .knob, .wash": variables(materials.solid) },
    "@media (forced-colors: active)": { ".wash::before": { display: "none" } },
  },
  // Whoever asks for more contrast sees where a field ends. A theme can ask for it, too.
  "@media (prefers-contrast: more)": {
    ":root, [data-theme]": {
      "--edge": "var(--input)",
      "--edge-invalid": "var(--destructive)",
      "--edge-focus": "var(--ring)",
    },
  },
}

/** The corner follows the height of the controls around it. */
const corner: CssRules = {
  ":root, [data-density], [data-theme]": { "--radius": "calc(var(--control-height) / 2 * var(--corner))" },
}

/** The lengths of a density are known as lengths to the browser, so that a change of density moves instead of jumping. The corner moves with the height it is made of. */
const lengths = Object.entries(tokens.density.standard).filter(([name]) => !name.endsWith("line-height"))
const glides = [...lengths.map(([name]) => name), "corner"].map((name) => `--${name} 200ms`).join(", ")
const densityMotion: CssRules = {
  ...Object.fromEntries(
    lengths.map(([name, value]) => [
      `@property --${name}`,
      { syntax: '"<length>"', inherits: "true", "initial-value": `${parseFloat(value) * 16}px` },
    ]),
  ),
  "@property --corner": { syntax: '"<number>"', inherits: "true", "initial-value": "1" },
  "@layer base": {
    ":root, [data-density], [data-theme]": { transition: glides },
    // Text takes its color from the page. In a theme of its own it takes that of the theme.
    "[data-theme]": { color: "var(--foreground)" },
    "@media (prefers-reduced-motion: reduce)": { ":root, [data-density], [data-theme]": { transition: "none" } },
  },
}

/** The sets have rules for the same media queries, which have to come last to win. */
const merge = (...sets: CssRules[]): CssRules => {
  const names = [...new Set(sets.flatMap(Object.keys))]
  const join = (name: string) => Object.assign({}, ...sets.map((set) => set[name] ?? {})) as CssRules
  const first = Object.assign({}, ...sets) as CssRules
  return Object.fromEntries([
    ...names.filter((name) => !name.startsWith("@media")).map((name) => [name, first[name]!]),
    ...names.filter((name) => name.startsWith("@media")).map((name) => [name, join(name)]),
  ])
}

/** Every rule that a utility class cannot say. */
export const themeRules: CssRules = {
  ...nacre,
  ...well,
  ...rolling,
  ...pearl,
  ...facets,
  ...densityMotion,
  ...material,
  ...corner,
  "@layer components": merge(
    ...[agentMark, nacre, well, rolling, pearl, facets, material].map((set) => set["@layer components"] as CssRules),
  ),
}
