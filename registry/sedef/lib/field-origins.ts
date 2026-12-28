import * as React from "react"

/** What became of a value that an agent has proposed. */
export type OriginState = "suggested" | "accepted" | "edited" | "reverted"

/** A value an agent would like to write, and where it has it from. */
export interface Proposal<V> {
  value: V
  source: { label: string; href?: string }
  /** The agent is not sure, or the field matters too much to accept it with the rest. */
  needsReview?: boolean
  /** Why it needs review, or why the agent chose this value. */
  reason?: string
}
/** What an app can tell the agent about its proposal. */
export type ProposeResult = { applied: true } | { applied: false; reason: "edited-by-person" }

/** Where the value of a field comes from. */
export interface FieldOriginEntry<V> {
  state: OriginState
  proposal: Proposal<V>
  /** The value from before the first proposal. */
  previous: V
  /** A proposal that came after a person had decided. It waits, and changes nothing. */
  later?: Proposal<V>
}

/** Forms often hand back a copy, so lists, dates and plain objects are compared by what they hold. */
function same(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false
  const kind = Object.getPrototypeOf(a)
  if (kind !== Object.getPrototypeOf(b)) return false
  if (a instanceof Date) return Object.is(a.getTime(), (b as Date).getTime())
  if (kind !== Array.prototype && kind !== Object.prototype && kind !== null) return false
  const names = Object.keys(a)
  return (
    names.length === Object.keys(b).length &&
    names.every((name) => Object.hasOwn(b, name) && same(a[name as never], b[name as never]))
  )
}

interface Decision {
  /** A person typed, accepted or reverted. From then on only a person changes the value. */
  locked: boolean
  entry?: FieldOriginEntry<unknown>
  /** What was written last. The form may need a moment to give it back. */
  written?: { value: unknown; before: unknown }
  /** What the form made of the proposal, such as a text without the spaces around it. */
  kept?: { value: unknown }
}

const hasArrived = ({ written }: Decision, value: unknown) => written !== undefined && !same(value, written.before)

interface Form<T> {
  values: T
  onChange: <K extends keyof T>(name: K, value: T[K]) => void
}

/**
 * Remembers which fields an agent wrote, and what people decided about them. The values stay in the form of the app.
 * Give the component that calls it a key for each record, so that decisions do not move on to the next one.
 */
export function useFieldOrigins<T extends Record<string, unknown>>(form: Form<T>) {
  // Decisions must count within the same event, before React renders again, so they are kept outside its state.
  const [decisions] = React.useState(() => new Map<keyof T, Decision>())
  const [, redraw] = React.useReducer((count: number) => count + 1, 0)
  const latest = React.useRef(form)
  React.useLayoutEffect(() => {
    latest.current = form
    // Once the form has moved on from the old value, it is the only one to ask.
    for (const [name, decision] of decisions) {
      if (!hasArrived(decision, form.values[name])) continue
      if (decision.entry?.state === "suggested") decision.kept = { value: form.values[name] }
      decision.written = undefined
    }
  })

  const [actions] = React.useState(() => {
    const decisionOf = (name: keyof T) => {
      const decision = decisions.get(name) ?? { locked: false }
      decisions.set(name, decision)
      return decision
    }
    const current = (name: keyof T, values: T = latest.current.values) => {
      const written = decisions.get(name)?.written
      return written && same(values[name], written.before) ? written.value : values[name]
    }
    const write = <K extends keyof T>(name: K, value: T[K]) => {
      const decision = decisionOf(name)
      decision.written = { value, before: latest.current.values[name] }
      decision.kept = undefined
      latest.current.onChange(name, value)
    }
    const stateOf = (name: keyof T, values?: T): OriginState | undefined => {
      const decision = decisions.get(name)
      const entry = decision?.entry
      // The first new value the form shows is its version of the proposal.
      if (entry?.state !== "suggested" || hasArrived(decision!, (values ?? latest.current.values)[name]))
        return entry?.state
      return same(current(name, values), decision!.kept ? decision!.kept.value : entry.proposal.value)
        ? "suggested"
        : "edited"
    }
    const isLocked = (name: keyof T) => decisions.get(name)?.locked || stateOf(name) === "edited"
    const decide = (name: keyof T, state: OriginState) => {
      const decision = decisionOf(name)
      decision.locked = true
      if (decision.entry) decision.entry = { ...decision.entry, state }
      redraw()
    }

    return {
      current,
      stateOf,
      /** The only way for an agent to write. It never changes a field that a person has decided about. */
      propose<K extends keyof T>(name: K, proposal: Proposal<T[K]>): ProposeResult {
        const decision = decisionOf(name)
        const value = current(name)
        if (isLocked(name)) {
          decision.locked = true
          const { later: _, ...entry } = decision.entry ?? { state: "edited" as const, proposal, previous: value }
          decision.entry = {
            ...entry,
            state: stateOf(name) ?? "edited",
            ...(!same(value, proposal.value) && { later: proposal }),
          }
          redraw()
          return { applied: false, reason: "edited-by-person" }
        }
        decision.entry = { state: "suggested", proposal, previous: decision.entry ? decision.entry.previous : value }
        write(name, proposal.value)
        redraw()
        return { applied: true }
      },
      /** A person changed the field. Call it from the control, not when a record loads. */
      change<K extends keyof T>(name: K, value: T[K]) {
        decide(name, "edited")
        write(name, value)
      },
      accept: (name: keyof T) => decide(name, "accepted"),
      /** Accepts what is still open, except for fields that need review. */
      acceptRest() {
        for (const [name, { entry }] of decisions)
          if (stateOf(name) === "suggested" && !entry!.proposal.needsReview) decide(name, "accepted")
      },
      /** Brings back the value from before the agent. */
      revert(name: keyof T) {
        const entry = decisions.get(name)?.entry
        if (!entry) return
        decide(name, "reverted")
        write(name, entry.previous as T[keyof T])
      },
      /** A person chose the proposal that was waiting. */
      takeLater(name: keyof T) {
        const decision = decisions.get(name)
        if (!decision?.entry?.later) return
        const { later } = decision.entry
        decision.entry = { state: "accepted", proposal: later, previous: current(name) }
        write(name, later.value as T[keyof T])
        redraw()
      },
      dismissLater(name: keyof T) {
        const decision = decisions.get(name)
        if (!decision?.entry) return
        const { later: _, ...entry } = decision.entry
        decision.entry = entry
        redraw()
      },
    }
  })

  const { current: _, stateOf, ...rest } = actions
  return {
    ...rest,
    /** Where the value of a field comes from. Nothing when no agent has touched it. */
    entry<K extends keyof T>(name: K): FieldOriginEntry<T[K]> | undefined {
      const entry = decisions.get(name)?.entry
      return entry && { ...(entry as FieldOriginEntry<T[K]>), state: stateOf(name, form.values)! }
    },
    /** Fields an agent wrote and nobody has looked at. */
    pending: [...decisions.keys()].filter((name) => stateOf(name, form.values) === "suggested"),
  }
}
