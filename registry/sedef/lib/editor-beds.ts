import * as React from "react"
import { cn } from "cn"
import type { EditorState } from "prosemirror-state"
import type { EditorView } from "prosemirror-view"
import { floats, layBeds, linesOf } from "./beds"
import type { Place } from "./document-schema"
import { passLight } from "./motion"
import { type Offer, sentencesOf } from "./document-sentences"

/** What the beds follow. */
interface Following {
  state?: EditorState
  version?: object
  /** The suggestion that is open. */
  item?: Offer
  /** The sentence that is spoken of. */
  under?: Place
  /** What agents wrote is marked. */
  isMarked: boolean
  people: { id: string; isAgent?: boolean }[]
}

/** A bed goes from sentence to sentence, and the new words of an open suggestion turn to plates. */
export function useEditorBeds(
  {
    view,
    box,
    beds,
    hands,
  }: {
    view: React.RefObject<EditorView | null>
    box: React.RefObject<HTMLElement | null>
    /** Holds the bed of the sentence that is spoken of. */
    beds: React.RefObject<HTMLElement | null>
    /** Holds the beds of what agents wrote. */
    hands: React.RefObject<HTMLElement | null>
  },
  { state, version, item, under, isMarked, people }: Following,
) {
  const lit = React.useRef<string>(undefined)
  const lay = React.useCallback(() => {
    const editor = view.current
    if (!editor || editor.isDestroyed) return
    const linesAt = ({ from, to }: Place, id?: string) => {
      const range = document.createRange()
      const [start, end] = [editor.domAtPos(from, 1), editor.domAtPos(to, -1)]
      range.setStart(start.node, start.offset)
      range.setEnd(end.node, end.offset)
      const words = id === undefined ? [] : [...editor.dom.querySelectorAll(`[data-offer="${CSS.escape(id)}"]`)]
      const element = start.node instanceof Element ? start.node : start.node.parentElement!
      return linesOf(
        [...range.getClientRects(), ...words.flatMap((one) => [...one.getClientRects()])],
        parseFloat(getComputedStyle(element).lineHeight) || 26,
        box.current!,
      )
    }
    for (const one of editor.dom.querySelectorAll<HTMLElement>("[data-offer]"))
      one.querySelector("ins")!.toggleAttribute("data-on", one.dataset.offer === item?.id)
    const isNew = under && lit.current !== (item?.id ?? "busy")
    lit.current = under && (item?.id ?? "busy")
    const lines = layBeds(
      beds.current!,
      under ? linesAt(under, item?.id) : [],
      cn("absolute -z-1 rounded-lg bg-bed", item ? "nacre" : "nacre-wait", floats),
    )
    for (const bed of beds.current!.children) bed.toggleAttribute("data-busy", Boolean(under && !item))
    if (item && isNew) lines.forEach((bed, index) => setTimeout(() => passLight(bed), index * 90))
    // Two sentences of agents that follow each other lie on one bed.
    const runs: Place[] = []
    if (isMarked)
      for (const one of sentencesOf(editor.state.doc)) {
        if (!people.some((person) => person.isAgent && person.id === one.who)) continue
        const before = runs.at(-1)
        if (before && one.from - before.to < 2) before.to = one.to
        else runs.push({ from: one.from, to: one.to })
      }
    layBeds(
      hands.current!,
      runs.flatMap((one) => linesAt(one)),
      cn("absolute -z-1 rounded-lg bg-bed", floats),
    )
  }, [view, box, beds, hands, item, under, isMarked, people])
  React.useLayoutEffect(() => {
    lay()
    const size = new ResizeObserver(lay)
    size.observe(box.current!)
    return () => size.disconnect()
  }, [box, lay, state, version])
}
