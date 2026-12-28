import * as React from "react"
import { closeHistory } from "prosemirror-history"
import { type EditorState, TextSelection, type Transaction } from "prosemirror-state"
import type { EditorView } from "prosemirror-view"
import { float } from "./beds"
import { tell } from "./editor-plugins"
import { still } from "./motion"

/** Blocks are moved by hand, or with Alt and the arrow keys. The handle stands beside the one that is meant. */
export function useEditorBlocks(
  {
    view,
    now,
    box,
    grip,
  }: {
    view: React.RefObject<EditorView | null>
    now: React.RefObject<EditorState | undefined>
    box: React.RefObject<HTMLElement | null>
    grip: React.RefObject<HTMLElement | null>
  },
  commit: (tr: Transaction) => void,
  /** The text itself is not shown now. */
  isAway: boolean,
) {
  /** The index of the block with the handle. */
  const held = React.useRef(-1)
  const blocks = () => [...view.current!.dom.children] as HTMLElement[]
  const showGrip = (index: number) => {
    const block = blocks()[index]
    if (!block || isAway) return float(grip.current!, false)
    held.current = index
    const line =
      parseFloat(getComputedStyle(block.matches("ul,ol") ? block.firstElementChild! : block).lineHeight) || 26
    const middle = block.matches("table,pre,blockquote") ? 20 : Math.min(line, block.offsetHeight) / 2
    float(grip.current!, true, {
      top: `${block.getBoundingClientRect().top - box.current!.getBoundingClientRect().top + middle - grip.current!.offsetHeight / 2}px`,
    })
  }
  const move = (index: number, target: number, tops?: number[]) => {
    const { doc, tr, selection } = now.current!
    if (index < 0 || target < 0 || index >= doc.childCount || target >= doc.childCount || index === target) return
    const from = tops ?? blocks().map((one) => one.getBoundingClientRect().top)
    const placeOf = (index: number) => {
      let pos = 0
      for (let i = 0; i < index; i++) pos += doc.child(i).nodeSize
      return pos
    }
    const node = doc.child(index)
    const start = placeOf(index)
    const goal = target > index ? placeOf(target + 1) - node.nodeSize : placeOf(target)
    closeHistory(tr)
      .delete(start, start + node.nodeSize)
      .insert(goal, node)
    const isInside = selection.from > start && selection.to < start + node.nodeSize
    if (isInside)
      tr.setSelection(TextSelection.create(tr.doc, selection.anchor + goal - start, selection.head + goal - start))
    commit(tell(tr, { moved: { from: start, to: start + node.nodeSize, by: goal - start } }).setMeta("signed", true))
    const order = from.map((_, i) => i)
    order.splice(target, 0, ...order.splice(index, 1))
    if (!still())
      blocks().forEach((block, i) => {
        const by = from[order[i]!]! - block.getBoundingClientRect().top
        if (!(i === target && tops) && Math.abs(by) > 0.5)
          block.animate(
            { translate: [`0 ${by}px`, "0 0"] },
            { duration: 260, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
          )
      })
    return blocks()[target]
  }
  const moveBy = (index: number, by: number) => {
    const block = move(index, index + by)
    block?.scrollIntoView({ block: "nearest" })
    if (block && grip.current!.hasAttribute("data-on")) showGrip(index + by)
    return Boolean(block)
  }
  return { blocks, held, showGrip, move, moveBy }
}
