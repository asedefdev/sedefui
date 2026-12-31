import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "theme",
  title: "Theme",
  kind: "theme",
  group: "Foundation",
  version: "0.6.0",
  tier: "free",
  summary:
    "Colors, spacing, type, corners, density and material as CSS variables, for light and dark. A function makes a whole theme from your brand color, and every component follows three rules: bed, plate and light.",
  keywords: [
    "color",
    "token",
    "dark mode",
    "brand",
    "font",
    "radius",
    "density",
    "dense",
    "compact",
    "cozy",
    "comfortable",
    "icon",
    "language",
    "glass",
    "solid",
    "color scheme",
    "white label",
    "contrast",
  ],
  useWhen: [
    "You set up a project. Every component needs it.",
    "A brand or an institution needs its own look: give defineTheme one color, a corner and a material, and put the CSS it returns after the default theme. With ink, a deep tone of the brand, text, beds and data take the color too. Change no component.",
    "Every customer has their own colors: defineTheme also runs in the app, and data-theme can stand on any part of the page.",
  ],
  avoidWhen: [
    {
      when: "One screen needs a special color.",
      use: "An existing token. Add a new token only when its meaning is new.",
    },
  ],
  parts: [
    { name: "background, foreground", description: "The page surface and its text." },
    { name: "primary, primary-foreground", description: "The one main action of a section." },
    { name: "secondary, secondary-foreground", description: "Quiet filled controls." },
    { name: "muted, muted-foreground", description: "Quiet surfaces and supporting text." },
    { name: "accent, accent-foreground", description: "The highlighted row of a menu or list." },
    {
      name: "card, card-foreground",
      description: "Raised surfaces on the page. Their fill sets them apart, never a line around them.",
    },
    { name: "popover, popover-foreground", description: "Surfaces above the page, such as dialogs." },
    {
      name: "bed, bed-hover",
      description:
        "A place where something can happen: a field, a track, a quiet button. One flat tone, without a line or a shadow.",
    },
    {
      name: "plate",
      description:
        "What is chosen or held. It lies in a bed, plate-inset away from every edge, and its corner (rounded-md) runs parallel to that of the bed (rounded-lg).",
    },
    {
      name: "plate-inset",
      description: "How far a plate stays from the edge of its bed: about a tenth of the height. Set by density.",
    },
    {
      name: "nacre-1 to nacre-3, nacre-on-plate, nacre-on-ink",
      description:
        "The light of the shell, and how much of it falls on a plate and on ink. It is never seen at rest. It passes once when something changes, and goes on passing while work goes on.",
    },
    {
      name: "nacre, nacre-toggle, nacre-wait, nacre-ring, glide",
      description:
        "Classes for that light and for the way a plate moves. Use nacre-wait with data-busy or aria-busy on a surface that waits. nacre-ring is a small ring for one step of long work: with data-busy the light goes round it, and with data-still as well it stands still. Do not use the light as decoration.",
    },
    {
      name: "tone-1 to tone-3, on-tone, facets",
      description:
        "How light the three facets of an agent's tile are, the color of the letter on them, and the class that draws them. Use Avatar with kind, tone and cut, and never this class.",
    },
    {
      name: "rolling",
      description:
        "What a digit rolls in when a number changes. lib/roll.ts sets it. Use RollingNumber, or ref={smoothText} from lib/motion.ts on an element of your own, and never this class.",
    },
    {
      name: "brand, brand-foreground",
      description:
        "What is switched on, decided or current: a checked box, the selected day. It is ink until your brand gives it a color.",
    },
    {
      name: "brand-text",
      description:
        "The brand as text on the page and on a soft tint of itself. It is as much darker or lighter than the brand as it takes to be readable.",
    },
    { name: "border", description: "Dividers." },
    {
      name: "input",
      description:
        "The fill of a Switch that is off, and the line that text fields, checkboxes and radio buttons get when the user asks for more contrast. Without that wish they are only filled.",
    },
    {
      name: "raised, lifted, float",
      description:
        "Depth, as shadow-raised for cards, shadow-lifted for the field somebody writes in and shadow-float for what opens above the page. They draw no line around the surface.",
    },
    { name: "ring", description: "The focus indicator." },
    { name: "destructive", description: "Errors and actions that delete." },
    { name: "success, warning", description: "Status text and its tint. Always say the status in words too." },
    {
      name: "overlay",
      description:
        "The color that dims the page behind a dialog of glass. Behind a solid one the page turns to mist in the color of the background.",
    },
    {
      name: "radius",
      description:
        "The corner of a control: half its height times corner. Every other corner is derived from it. Set corner, not this.",
    },
    {
      name: "corner",
      description:
        "How round everything is, from 0, sharp, to 1, a capsule. One number for all components and densities.",
    },
    {
      name: "floating, veil, wash, knob, pour",
      description:
        "Classes for the material. floating is a surface above the page, veil a strip that content passes under, at the edge of such a surface or, with sticky, of anything else, and wash a soft ground in the color of the brand that only shows in glass. They follow data-material. Put ref={glass} from lib/glass.ts on a floating or a veil of your own, so that it bends light at its rim. knob is what a finger holds, such as that of a switch: it turns to glass while it is held, and needs the ref too. pour, next to floating, is for a panel with ref={followOpener} around it: in glass it comes out of what opens it like a drop, and goes back.",
    },
    {
      name: "glass-tint, glass-opacity, glass-curve, glass-rim-*, glass-shine, glass-touch",
      description:
        "How much of its own color glass has where it bends light, and where it is only frosted, how bright what lies behind gets, the light at the rim and how strong it is, and the light where glass is pressed. defineTheme makes glass as clear as the text on it allows.",
    },
    {
      name: "glass-muted-foreground, glass-destructive, glass-success, glass-warning, glass-brand-text",
      description:
        "Text on glass, a little stronger than on the page. Inside a floating surface the usual names, such as text-muted-foreground, already are these.",
    },
    {
      name: "well",
      description:
        "The class of every place to write in: a bed that turns to a plate and rises while it is in use. Use Input, Textarea or another field, and this class only for one of your own, on the input or on what holds it.",
    },
    {
      name: "edge, edge-invalid, edge-focus",
      description: "The line around fields. It is transparent until a person or a theme asks for more contrast.",
    },
    {
      name: "defineTheme, themeCss",
      description:
        "Functions in lib/define-theme.ts. defineTheme({ brand, tint, hue, corner, material, contrast, pin }) returns light and dark colors and a report of their contrast. themeCss(name, theme) returns the CSS for data-theme. They have no dependencies.",
    },
    {
      name: "theme-corporate, theme-finance, theme-atelier, theme-glass, theme-high-contrast",
      description:
        'Sample themes. Install one as @sedef/theme-corporate and set data-theme="corporate" on the page or on a part of it.',
    },
    {
      name: "control-height, control-height-sm, control-height-xs, control-padding",
      description:
        "Size of buttons and inputs, of small buttons and of controls inside a line of text. Set by density, and never below 24 pixels.",
    },
    {
      name: "row-height, mark-size",
      description: "Height of a table row, and size of checkboxes, radio buttons and switches. Set by density.",
    },
    { name: "spacing", description: "The step every gap and padding is a multiple of." },
    {
      name: "space-item, space-stack, space-inset, space-section",
      description:
        "The room between small things that belong together, between fields, inside a card or dialog, and between sections. Set by density. Use them as p-(--space-inset).",
    },
    {
      name: "text-xs to text-4xl",
      description:
        "Type sizes with their line heights. text-xs and text-sm, the sizes of most components, are set by density.",
    },
    {
      name: "icon-size, icon-stroke",
      description:
        "The size and line width of icons. The size is set by density. Icons have two layers, a quiet one behind and a solid one in front. lib/more-icons.tsx has some for your app, and icon() in lib/icon.tsx draws new ones. To use another icon set, change lib/icons.tsx, the one file that every component takes its icons from.",
    },
    {
      name: "category-1 to category-6",
      description: "Six text colors with a matching -surface, to tell groups apart. They never mean a status.",
    },
    {
      name: "agent-mark",
      description:
        'A class that marks what an agent changed and no person has looked at yet, with a bar in the color of the brand. Use it with data-agent-mark="on" or "off", say it in words too, and use it for nothing else.',
    },
    { name: "font-sans, font-mono", description: "Geist and Geist Mono. Replace them with your brand's fonts." },
  ],
  variants: [
    {
      prop: "data-density",
      value: "dense",
      meaning:
        "Rows and controls of 24 pixels, for the fullest tables and for people who know the screen by heart. Not for touch.",
    },
    {
      prop: "data-density",
      value: "compact",
      meaning: "28 pixels, for screens full of data and tools used all day. What opens from the container follows it.",
    },
    {
      prop: "data-density",
      value: "cozy",
      meaning: "Controls of 32 and rows of 34 pixels, for apps with both lists and forms.",
    },
    {
      prop: "data-density",
      value: "standard",
      meaning:
        "The default: controls of 36 and rows of 44 pixels. Set it inside another container to return to the usual size.",
    },
    {
      prop: "data-density",
      value: "comfortable",
      meaning:
        "Controls of 44 and rows of 56 pixels, for few fields, for reading and for touch. Every component has all five.",
    },
    { prop: "data-material", value: "solid", meaning: "The default. What floats is a surface and its shadow." },
    {
      prop: "data-material",
      value: "glass",
      meaning:
        "Menus, dialogs, sheets, toasts and the bars that content passes under are clear: what lies behind them keeps its color, is soft, and in Chromium folds over at the rim. Panels pour out of what opens them, and light spreads where glass is pressed. Safari and Firefox show frosted glass. For individuals and screens with little on them. It turns solid for people who ask for less transparency or more contrast.",
    },
    {
      prop: "data-theme",
      value: "corporate",
      meaning:
        "The name of a theme you installed or made. On the page or on any part of it. What opens from that part follows it.",
    },
  ],
  accessibility: [
    "Text pairs are tested at 4.5:1, focus rings and the input color at 3:1. The quiet fill of an empty field, checkbox or radio button is below that on purpose. defineTheme keeps to the same limits. A color you pin is used as it is: read theme.report for the text it makes hard to read.",
    "Always pair a surface with its own foreground token.",
    "The light stands still for people who ask for less motion, and is gone in forced colors. Never let it be the only sign that work goes on: say it with aria-busy or in words too.",
  ],
  examples: [
    {
      title: "Supporting text on a quiet surface",
      kind: "good",
      code: `export function Hint() {
  return <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">Changes apply to all members.</p>
}`,
    },
    {
      title: "Compact density on a container",
      kind: "good",
      code: `import { Button } from "@/components/ui/button"

export function Toolbar() {
  return (
    <div data-density="compact" className="flex gap-2">
      <Button variant="outline">Export</Button>
    </div>
  )
}`,
    },
    {
      title: "A theme from the color of a brand",
      kind: "good",
      code: `import { defineTheme, themeCss } from "@/lib/define-theme"

const theme = defineTheme({ brand: "#1d5fae", tint: 0.24, corner: 0.5, material: "solid" })

export function Brand({ children }: { children: React.ReactNode }) {
  return (
    <div data-theme="north">
      <style>{themeCss("north", theme)}</style>
      {children}
    </div>
  )
}`,
    },
    {
      title: "Raw colors that ignore dark mode and branding",
      kind: "bad",
      violates: "no-raw-values",
      code: `export function Hint() {
  return <p style={{ color: "#667085" }} className="bg-gray-100 p-4">Changes apply to all members.</p>
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@fontsource-variable/geist", "@fontsource-variable/geist-mono", "tw-animate-css"],
  registryDependencies: [],
  changelog: [
    {
      version: "0.6.0",
      notes:
        "defineTheme takes ink, the color of the text, and beds, data and the plate in the dark take it along. Beds also follow a pinned foreground. The report counts text on the wash. What is open above the page follows a theme, density or material that changes meanwhile.",
    },
    {
      version: "0.5.1",
      notes:
        "passLight also finds the light that lies right in an element, so that the element can keep room for a finger.",
    },
    {
      version: "0.5.0",
      notes: "nacre-ring, a small ring that the light goes round while a step of long work goes on.",
    },
    {
      version: "0.4.0",
      notes:
        "tint reaches two and a half times as far, so that a theme can show its brand in the grays. For the look you had, multiply your value by 0.4. The ready themes look as before.",
    },
    { version: "0.3.1", notes: "The tones are a little deeper in light, so that a tile keeps its outline on a bed." },
    { version: "0.3.0", notes: "Eight tones of the shell and eight cuts of the star, for the tiles of agents." },
    {
      version: "0.2.0",
      notes: "The class well for every place to write in, the shadow lifted, and mist behind solid windows.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
