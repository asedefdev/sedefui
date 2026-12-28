import type { GuidelineTopic } from "./types"

/** Rules for whole screens, by topic. */
export const guidelines: Record<GuidelineTopic, string[]> = {
  layout: [
    "Give every screen one page title and at most one primary action.",
    "Put the primary action last in reading order within its group: Cancel, then Save.",
    "Use one column for forms. Pair fields only when they are read together, such as city and postcode.",
    "For a set of choices: Radio Group for 2 to 5, Select for 6 to 15, Combobox for more.",
    "Separate groups with space and a heading before you reach for a border or a card.",
    "Use logical direction classes (ps-, pe-, start-, end-) so the screen works right to left. Set dir on the html element, and wrap the app in DirectionProvider from @base-ui/react/direction-provider for the arrow keys.",
  ],
  density: [
    "There are five densities: dense for the fullest tables and for people who know the screen by heart, compact for screens full of data and tools used all day, cozy for apps with both lists and forms, standard for most screens, comfortable for few fields and for touch. A screen with a table and a form follows its table; its dialogs stay standard.",
    'Set density once on a container with data-density="compact". Do not resize single controls.',
    "Menus, lists, tooltips and dialogs take the density of what opens them. Do not repeat it on their content. Set it there only when they should differ.",
    "Take heights, padding and gaps from the density tokens, such as h-(--row-height) and gap-(--space-item), never from fixed classes. Then your own parts follow all five densities, too.",
    "Keep pointer targets at least 24 by 24 pixels in dense, too.",
  ],
  copy: [
    'Name buttons after what they do: "Send invite", not "OK" or "Submit".',
    "Say what went wrong and how to fix it in every error message.",
    "Pass all user-facing text as children or props so it can be translated.",
    "Use sentence case for titles, labels and buttons.",
    "Do not use placeholder text as the label or as the only instruction.",
  ],
  states: [
    "Every data view renders empty, loading and error states.",
    "Explain in an empty state what will appear there and offer the action that creates it.",
    "Keep entered values when saving fails, and show the error next to the field it belongs to.",
    "Disable a control only when the reason is visible. Otherwise allow the action and explain the problem.",
    "Before deleting something, ask in an Alert Dialog. After an action that can be undone, offer Undo in a Toast.",
    "Never signal a state by color alone. Add text or an icon.",
  ],
  motion: [
    "Nothing changes from one frame to the next. Give every hover, focus, checked, disabled and selected style the transition class.",
    "Keep it fast: 100 to 200 milliseconds for a change in place, up to 300 for a panel that slides in.",
    "What appears fades in and what leaves fades out: use data-starting-style and data-ending-style, or animate-in and animate-out.",
    "A number that changes rolls to its new value, digit by digit: use RollingNumber. On an element that already exists, such as a title or a status line, put ref={smoothText} from lib/motion. Never let a number fade, jump or count up on its own.",
    "Keep a size constant when you can. Where content must change it, put ref={smoothHeight} from lib/motion on the element, in a Client Component.",
    "Pair every transition with motion-reduce:transition-none, and every animation with motion-reduce:animate-none.",
  ],
}
