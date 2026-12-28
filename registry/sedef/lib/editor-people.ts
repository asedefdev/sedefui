import * as React from "react"
import type { EditorState, Selection, Transaction } from "prosemirror-state"
import type { EditorView } from "prosemirror-view"
import { float } from "./beds"
import { by, schema } from "./document-schema"
import { beginsWith } from "./mentions"

const none: never[] = []

/** The list of people that opens after an @: who is in it, where it stands, and what the keys do in it. */
export function useEditorPeople<P extends { id: string; name: string }>(
  {
    view,
    now,
    box,
    pane,
  }: {
    view: React.RefObject<EditorView | null>
    now: React.RefObject<EditorState | undefined>
    box: React.RefObject<HTMLElement | null>
    pane: React.RefObject<HTMLElement | null>
  },
  {
    selection,
    people,
    me,
    commit,
    onMention,
  }: {
    /** Where somebody writes. Without it the list is closed. */
    selection?: Selection
    people: P[]
    me: string
    commit: (tr: Transaction) => void
    onMention?: (id: string) => void
  },
) {
  const list = React.useRef<HTMLDivElement>(null)
  const [at, setAt] = React.useState(0)
  const [closed, setClosed] = React.useState<number>()
  const typed = selection?.empty
    ? /(?:^|[\s(])@([^\s@]*)$/.exec(
        selection.$from.parent.textBetween(
          Math.max(0, selection.$from.parentOffset - 24),
          selection.$from.parentOffset,
          undefined,
          "\ufffc",
        ),
      )?.[1]
    : undefined
  const start = typed === undefined ? undefined : selection!.from - typed.length - 1
  const found =
    start === undefined || closed === start
      ? (none as P[])
      : people.filter((one) => one.id !== me && beginsWith(one.name, typed!))
  const isListed = found.length > 0
  const [kept, setKept] = React.useState(found)
  if (isListed && found.map((one) => one.id).join() !== kept.map((one) => one.id).join()) {
    setKept(found)
    setAt(0)
  }
  React.useLayoutEffect(() => {
    if (!isListed) return float(list.current!, false)
    const [origin, seen, caret] = [
      box.current!.getBoundingClientRect(),
      pane.current!.getBoundingClientRect(),
      view.current!.coordsAtPos(start!),
    ]
    const isRtl = getComputedStyle(box.current!).direction === "rtl"
    const { offsetWidth: width, offsetHeight: height } = list.current!
    const top = caret.bottom + 6 + height < seen.bottom ? caret.bottom + 6 : caret.top - 6 - height
    float(list.current!, true, {
      left: `${Math.max(8, Math.min(caret.left - origin.left - (isRtl ? width : 0), origin.width - width - 8))}px`,
      top: `${top - origin.top}px`,
    })
  }, [view, box, pane, isListed, start, kept])
  const names = React.useId()
  React.useEffect(() => {
    const { dom } = view.current!
    if (isListed) {
      dom.setAttribute("aria-controls", names)
      dom.setAttribute("aria-activedescendant", `${names}-${at}`)
    } else {
      dom.removeAttribute("aria-controls")
      dom.removeAttribute("aria-activedescendant")
    }
  }, [view, isListed, at, names])
  const choose = ({ id, name }: P) => {
    const mine = [by({ who: me })]
    commit(
      now
        .current!.tr.replaceWith(start!, now.current!.selection.from, [
          schema.nodes.mention!.create({ id, name }, undefined, mine),
          schema.text(" ", mine),
        ])
        .setMeta("signed", true),
    )
    view.current!.focus()
    onMention?.(id)
  }
  /** Whether the list took the key. */
  const onKey = (event: KeyboardEvent) => {
    if (event.isComposing || !isListed) return false
    const by = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0
    if (by) setAt((at + by + found.length) % found.length)
    else if (event.key === "Enter" || event.key === "Tab") choose(found[at]!)
    else if (event.key === "Escape") setClosed(start)
    else return false
    return true
  }
  // While it fades, the list keeps the names it had.
  return { listRef: list, id: names, shown: isListed ? found : kept, isListed, at, setAt, choose, onKey }
}
