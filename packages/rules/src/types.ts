/** An error has to be fixed. A warning asks to look again. */
export type Severity = "error" | "warning"

/** The names of all checks. */
export type CheckId =
  | "no-raw-values"
  | "no-raw-element"
  | "icon-button-name"
  | "field-label"
  | "dialog-title"
  | "single-primary"
  | "confirm-destructive"
  | "disabled-reason"
  | "origin-source"
  | "decision-changes"
  | "impact-reversible"
  | "run-pause"
  | "prompt-goal"
  | "answer-sources"
  | "permission-use"
  | "handoff-note"
  | "notice-parts"

/** A check in words. How it looks at code is in packages/check. */
export interface CheckDefinition {
  id: CheckId
  severity: Severity
  message: string
  fix: string
}

/**
 * The groups of the menu. Data is work on many rows, Numbers is what stands behind a figure, Process is steps and signatures,
 * Trust is who may do and who did what, and Build is where people shape the app themselves.
 */
export type ItemGroup =
  | "Foundation"
  | "Agent"
  | "Data"
  | "Numbers"
  | "Process"
  | "Trust"
  | "Build"
  | "Input"
  | "Overlay"
  | "Navigation"
  | "Display"

/** A value an agent may give. A source, an action and a link are names that the app or Sedef checks. */
export type ScreenProp = { description: string; required?: true } & (
  | { type: "text"; maxLength?: number }
  | { type: "number"; min?: number; max?: number }
  | { type: "boolean" | "date" | "link" | "source" | "action" }
  | { type: "choice"; options: string[] }
  | { type: "list"; of: Record<string, ScreenProp> }
)
/** One part that an agent may put on a screen. */
export interface ScreenPart {
  name: string
  props: Record<string, ScreenProp>
  /** The parts it may hold, by name. */
  children: "none" | "any" | string[]
  /** What the user can do to it. Each can be bound to an action of the app. */
  events: string[]
}
/** How an agent inside a running app may use the item, or why it may not. */
export type ScreenRules = { parts: ScreenPart[] } | { unavailable: string }

/** The code of a free item is open to everyone, under the MIT license. That of a pro item comes with a paid license. The rules, the checks and the live examples of both are open. */
export type Tier = "free" | "pro"

/** Everything there is to know about an item: when to use it, its parts, its examples and its changes. */
export interface ItemRules {
  name: string
  title: string
  kind: "theme" | "component" | "block"
  group: ItemGroup
  version: string
  tier: Tier
  summary: string
  /** Other names people search for. */
  keywords: string[]
  useWhen: string[]
  avoidWhen: { when: string; use: string }[]
  parts: { name: string; description: string }[]
  variants: { prop: string; value: string; meaning: string }[]
  accessibility: string[]
  examples: { title: string; kind: "good" | "bad"; violates?: CheckId; code: string }[]
  checks: CheckId[]
  /** npm packages the item imports. */
  dependencies: string[]
  /** Other Sedef items the item imports, by name. */
  registryDependencies: string[]
  /** Files in registry/sedef/lib that come with the item, without their ending. */
  lib?: string[]
  /** Every component has it; the theme does not. */
  screen?: ScreenRules
  changelog: ChangeNote[]
}

/** What a version changes, for whoever has the one before it. A new last number only puts something right. */
export interface ChangeNote {
  version: string
  notes: string
  /** What they have to change in their own code by hand. */
  todo?: string
}

/** The work that a screen is for. */
export type ScreenGroup = "Agents" | "Money" | "Trade" | "Records" | "Teams" | "Systems" | "Access"

/** A whole screen that can be installed: several components at work together, with sample data. */
export interface Screen {
  name: string
  /** One or two words for a menu. */
  short: string
  title: string
  group: ScreenGroup
  tier: Tier
  /** Other names people search for. */
  keywords: string[]
  summary: string
  /** What somebody builds when this is the one to start from, in plain words, because an agent decides by them. */
  useWhen: string[]
  /** What looks alike and needs something else: a component, or another screen with screen- before its name. */
  avoidWhen: { when: string; use: string }[]
  /** What it is made of, by the names of the items. All of them are there when it opens, and the one that is seen first comes first. */
  pieces: string[]
  /** What a person asks their coding agent for. */
  ask: string
  /** What the file exports. It takes a language. */
  component: string
  /** The file that holds it, without its ending. It is installed into components/screens. */
  file: string
  languages: ("en" | "tr" | "ar")[]
}

/** The topics of the rules for whole screens. */
export type GuidelineTopic = "layout" | "density" | "copy" | "states" | "motion"
