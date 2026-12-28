import { baseKeymap, chainCommands, exitCode, toggleMark } from "prosemirror-commands"
import { history, isHistoryTransaction, redo, undo } from "prosemirror-history"
import { undoInputRule } from "prosemirror-inputrules"
import { keymap } from "prosemirror-keymap"
import type { Node } from "prosemirror-model"
import { liftListItem, sinkListItem, splitListItem } from "prosemirror-schema-list"
import { type Command, EditorState, Plugin, PluginKey, TextSelection, type Transaction } from "prosemirror-state"
import { Decoration, DecorationSet } from "prosemirror-view"
import { by, type Place, schema } from "./document-schema"
import { paste } from "./editor-paste"
import { typing } from "./editor-typing"
import type { Offer } from "./document-sentences"
import { fresh, gone } from "./suggest"

/** The suggestions that wait in the text, which one is open, and where the agent is at work. */
export interface Offers {
  items: Offer[]
  active: string | null
  busy: Place | null
}
/** What changes about the suggestions. */
export interface OffersChange {
  add?: Offer[]
  remove?: string[]
  /** All that are left after the whole text was replaced. */
  items?: Offer[]
  active?: string | null
  /** The sentence an agent looks at. */
  busy?: Place | null
  /** A block goes to another place with everything in it. */
  moved?: Place & { by: number }
}
/** Where the editor keeps its suggestions. */
export const offers = new PluginKey<Offers>("offers")
/** Hands a change of the suggestions to the editor, along with a transaction. */
export const tell = (tr: Transaction, change: OffersChange) => tr.setMeta(offers, change)

const offersPlugin = new Plugin<Offers>({
  key: offers,
  state: {
    init: () => ({ items: [], active: null, busy: null }),
    apply(tr, { items, active, busy }, before, after) {
      const change = (tr.getMeta(offers) as OffersChange | undefined) ?? {}
      if (change.remove) items = items.filter((one) => !change.remove!.includes(one.id))
      if (change.items) [items, busy] = [change.items, null]
      else if (tr.docChanged) {
        const { moved } = change
        const map = <T extends Place>(one: T): T =>
          moved && one.from >= moved.from && one.to <= moved.to
            ? { ...one, from: one.from + moved.by, to: one.to + moved.by }
            : { ...one, from: tr.mapping.map(one.from, 1), to: tr.mapping.map(one.to, -1) }
        const words = (doc: Node, one: Place) => doc.textBetween(one.from, one.to, "\n", "\ufffc")
        // Whoever rewrites the words in question has answered it.
        items = items.flatMap((old) => {
          const one = {
            ...map(old),
            ops: old.ops.map((op) =>
              op.from === op.to
                ? {
                    ...op,
                    from: tr.mapping.map(op.from, -1),
                    to: tr.mapping.map(op.from, -1),
                    ...(moved &&
                      op.from >= moved.from &&
                      op.to <= moved.to && { from: op.from + moved.by, to: op.to + moved.by }),
                  }
                : map(op),
            ),
          }
          return one.to > one.from &&
            one.ops.every((op, at) => op.to >= op.from && words(after.doc, op) === words(before.doc, old.ops[at]!))
            ? [one]
            : []
        })
        busy = busy && map(busy)
        if (busy && busy.to <= busy.from) busy = null
      }
      if (change.add) items = [...items, ...change.add].sort((a, b) => a.from - b.from)
      if (change.active !== undefined) active = change.active
      if (change.busy !== undefined) busy = change.busy
      if (active !== null && !items.some((one) => one.id === active)) active = null
      return { items, active, busy }
    },
  },
  props: {
    decorations(state) {
      return DecorationSet.create(
        state.doc,
        offers.getState(state)!.items.flatMap((one) =>
          one.ops.flatMap((op, index) => [
            ...(op.to > op.from
              ? [
                  Decoration.inline(op.from, op.to - (state.doc.textBetween(op.to - 1, op.to) === " " ? 1 : 0), {
                    nodeName: "del",
                    class: gone,
                  }),
                ]
              : []),
            ...(op.text
              ? [
                  Decoration.widget(
                    op.to,
                    () => {
                      const [word, space] = [document.createElement("ins"), document.createElement("span")]
                      space.dataset.offer = one.id
                      word.className = fresh
                      word.textContent = op.text.trim()
                      space.append(
                        ...(op.text.startsWith(" ") ? [" "] : []),
                        word,
                        ...(op.text.endsWith(" ") ? [" "] : []),
                      )
                      return space
                    },
                    { side: -1, marks: [], key: `${one.id}-${index}` },
                  ),
                ]
              : []),
          ]),
        ),
      )
    },
  },
})

/** What somebody writes carries their name. What they paste keeps the names that are in it. */
const signs = (me: string) =>
  new Plugin({
    appendTransaction(all, _before, state) {
      if (!all.some((tr) => tr.docChanged && tr.getMeta("signed") === undefined && !isHistoryTransaction(tr))) return
      const { tr } = state
      all.forEach((one, at) => {
        if (one.getMeta("signed") !== undefined || isHistoryTransaction(one)) return
        const isPasted = one.getMeta("paste") === true || one.getMeta("uiEvent") === "drop"
        one.mapping.maps.forEach((map, step) =>
          map.forEach((_from, _to, from, to) => {
            const later = one.mapping.slice(step + 1)
            const place = (pos: number, side: number) =>
              all.slice(at + 1).reduce((pos, next) => next.mapping.map(pos, side), later.map(pos, side))
            const [start, end] = [place(from, 1), place(to, -1)]
            if (end <= start) return
            state.doc.nodesBetween(start, end, (node, pos) => {
              if (node.isInline && !(isPasted && node.marks.some((mark) => mark.type === schema.marks.by)))
                tr.addMark(Math.max(start, pos), Math.min(end, pos + node.nodeSize), by({ who: me }))
            })
          }),
        )
      })
      return tr.docChanged ? tr.setMeta("signed", true) : undefined
    },
  })

/** Every row of a table keeps as many cells as the first one. */
const evenTables = new Plugin({
  filterTransaction(tr) {
    if (!tr.docChanged) return true
    let isEven = true
    tr.doc.descendants((node) => {
      if (node.type === schema.nodes.table)
        node.forEach((row) => {
          if (row.childCount !== node.firstChild!.childCount) isEven = false
        })
      return !node.isTextblock
    })
    return isEven
  },
})
const isInCell: Command = (state) => state.selection.$from.parent.type === schema.nodes.cell
/** To the next cell, or to the one before. Behind the last one, Tab goes on through the page. */
const toCell =
  (by: 1 | -1): Command =>
  (state, dispatch) => {
    if (!isInCell(state)) return false
    const cells: number[] = []
    const table = state.selection.$from.node(-2)
    const start = state.selection.$from.start(-2)
    table.descendants((node, pos) => {
      if (node.type === schema.nodes.cell) cells.push(start + pos + 1)
    })
    const next = cells[cells.indexOf(state.selection.$from.start()) + by]
    if (next === undefined) return false
    dispatch?.(
      state.tr
        .setSelection(TextSelection.create(state.doc, next, next + state.doc.resolve(next).parent.content.size))
        .scrollIntoView(),
    )
    return true
  }

const { bold, italic } = schema.marks
const { list_item } = schema.nodes
/** Everything the text can do while people write in it. */
export function live(me: string, { onUndo, onMove }: { onUndo: () => boolean; onMove: (by: 1 | -1) => boolean }) {
  // After Escape, Tab leaves the text, so nobody is caught in a list or a table.
  let isLeaving = false
  const unlessLeaving =
    (command: Command): Command =>
    (...given) =>
      !isLeaving && command(...given)
  return [
    new Plugin({
      props: {
        handleDOMEvents: {
          keydown: (_, event) => {
            if (!["Shift", "Tab"].includes(event.key)) isLeaving = event.key === "Escape"
            return false
          },
          blur: () => {
            isLeaving = false
            return false
          },
        },
      },
    }),
    offersPlugin,
    signs(me),
    evenTables,
    history(),
    typing,
    paste,
    keymap({
      "Mod-z": (state, dispatch) => onUndo() || undo(state, dispatch),
      "Shift-Mod-z": redo,
      "Mod-y": redo,
      // What Markdown has just turned into something is what was typed again.
      Backspace: undoInputRule,
      "Mod-b": toggleMark(bold!),
      "Mod-i": toggleMark(italic!),
      "Alt-ArrowUp": () => onMove(-1),
      "Alt-ArrowDown": () => onMove(1),
      Enter: chainCommands(isInCell, splitListItem(list_item!)),
      "Shift-Enter": chainCommands(exitCode, isInCell, splitListItem(list_item!), baseKeymap.Enter!),
      Tab: unlessLeaving(chainCommands(toCell(1), sinkListItem(list_item!))),
      "Shift-Tab": unlessLeaving(chainCommands(toCell(-1), liftListItem(list_item!))),
    }),
    keymap(baseKeymap),
  ]
}
/** A text of another day. What was new in it stands on a bed. */
export const past = (doc: Node, places: Place[]) =>
  EditorState.create({
    doc,
    plugins: [
      new Plugin({
        props: {
          decorations: ({ doc }) =>
            DecorationSet.create(
              doc,
              places.map(({ from, to }) =>
                Decoration.inline(from, to, {
                  class:
                    "rounded-[0.55em] box-decoration-clone bg-bed py-[0.1em] transition-colors duration-200 in-data-marked:bg-transparent motion-reduce:transition-none",
                }),
              ),
            ),
        },
      }),
    ],
  })
