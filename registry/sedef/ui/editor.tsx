"use client"

import * as React from "react"
import { cn } from "cn"
import { setBlockType, toggleMark } from "prosemirror-commands"
import { closeHistory, undo } from "prosemirror-history"
import type { Node } from "prosemirror-model"
import { liftListItem, wrapInList } from "prosemirror-schema-list"
import { type Command, EditorState, TextSelection, type Transaction } from "prosemirror-state"
import { EditorView } from "prosemirror-view"
import "prosemirror-view/style/prosemirror.css"

import { type EditorVersion, rewrite, turnInto, versionsOf } from "@/registry/sedef/lib/document-authors"
import { float, floats } from "@/registry/sedef/lib/beds"
import { documentOf, type EditorContent, markdownOf, nodeOf, nodesOf } from "@/registry/sedef/lib/document"
import { type Author, type EditorDocument, type Place, schema } from "@/registry/sedef/lib/document-schema"
import { useEditorBeds } from "@/registry/sedef/lib/editor-beds"
import { useEditorBlocks } from "@/registry/sedef/lib/editor-blocks"
import { useEditorPeople } from "@/registry/sedef/lib/editor-people"
import { live, offers, past, tell } from "@/registry/sedef/lib/editor-plugins"
import { contentOf, cutSigns, isHalf, type SourceKind, sourceOf } from "@/registry/sedef/lib/editor-source"
import { glass } from "@/registry/sedef/lib/glass"
import { BoldIcon, GripIcon, HeadingIcon, ItalicIcon, ListIcon } from "@/registry/sedef/lib/icons"
import { liftBlock } from "@/registry/sedef/lib/lift-block"
import { htmlOf } from "@/registry/sedef/lib/document-html"
import { smoothPlate, smoothText, still } from "@/registry/sedef/lib/motion"
import { prose } from "@/registry/sedef/lib/prose"
import { apply, type Offer, offerOf, sentenceAt, sentencesOf } from "@/registry/sedef/lib/document-sentences"
import type { Suggestion } from "@/registry/sedef/lib/suggest"
import { glideWords, stopWords, wordsOf } from "@/registry/sedef/lib/words"
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/sedef/ui/avatar"
import { Button } from "@/registry/sedef/ui/button"
import { Suggestions, type SuggestionsLabels } from "@/registry/sedef/ui/suggestions"
import { Switch } from "@/registry/sedef/ui/switch"

/** Somebody who writes in the text or can be called into it. */
interface EditorPerson extends Pick<React.ComponentProps<typeof Avatar>, "tone" | "cut"> {
  id: string
  name: string
  /** One or two letters for the Avatar. */
  short: string
  image?: string
  isAgent?: boolean
}
/** Something an agent does with one sentence, offered when words are selected. */
interface EditorAsk {
  label: string
  /** The id of the agent. */
  by: string
  /** Gets the sentence. Give another wording and the reason, or a note that says why it stays as it is. */
  run: (sentence: string) => Promise<Pick<Suggestion, "new" | "why" | "source"> | { note: string }>
}
/** lost: somebody has rewritten the words, so there is nothing left to answer. open: the answer was taken back. */
type EditorAnswer = "accepted" | "refused" | "open" | "lost"

interface EditorLabels {
  bold: string
  italic: string
  heading: string
  list: string
  /** Names the bar over selected words. */
  tools: string
  /** Names the handle of a paragraph. Say that Alt and the arrow keys move it, too. */
  move: string
  /** Names the list that opens after an @. */
  people: string
  /** Names the switch that shows what agents wrote. */
  written: string
  /** Who wrote the sentence that is clicked, and which person approved it. */
  wrote: (author: EditorPerson, approvedBy?: EditorPerson) => string
  /** Opens the suggestions, such as "3 suggestions". With 0 it says that there are none. */
  open: (count: number) => string
  accepted: string
  refused: string
  undo: string
  /** An agent looks at a sentence. */
  looking: string
  /** It could not. */
  failed: string
  suggestions: SuggestionsLabels
}

/** What the app can do with the text from outside, through a ref. */
interface EditorHandle {
  /** Puts Markdown or HTML at the end, where it can be seen. */
  insert: (content: EditorContent, author: Author) => void
  /** Replaces the whole text, for example with an older version. It can be undone. */
  replace: (content: EditorContent) => void
  focus: () => void
}
type EditorProps = Omit<React.ComponentProps<"div">, "children" | "defaultValue" | "ref"> & {
  ref?: React.Ref<EditorHandle>
  /** Names the text for screen readers. */
  label: string
  /** Markdown, HTML as { html }, or what onValueChange gave before. For another text, give the editor another key. */
  defaultValue: EditorContent
  onValueChange?: (document: EditorDocument) => void
  /** Everybody who writes here, people and agents. */
  people: EditorPerson[]
  /** The id of who sits in front of it. */
  me: string
  /** What agents suggest. It keeps to the words while people write around them. */
  suggestions?: Suggestion[]
  onAnswer?: (id: string, answer: EditorAnswer) => void
  asks?: EditorAsk[]
  /** Somebody was called with an @. */
  onMention?: (id: string) => void
  /** Shows this version in place of the text. The text itself waits unchanged. */
  version?: EditorVersion
  /** Shows what the text is made of, as Markdown or HTML. It can be changed there, too. */
  source?: SourceKind
  labels: EditorLabels
}

const none: never[] = []
const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time))

/** Where the text and its source stand, so that one lies over the other. */
const column = "mx-auto max-w-176 ps-9 pe-4 text-[length:round(calc(var(--text-sm)*8/7),0.5px)] sm:ps-12 sm:pe-10"
const scrolls =
  "overflow-y-auto transition-[opacity,visibility] duration-200 [mask-image:linear-gradient(transparent,#000_0.75rem,#000_calc(100%-0.75rem),transparent)] motion-reduce:transition-none"

/** What can be done with the words that are selected. */
function EditorTools({
  at: { view, box, pane },
  state,
  labels,
  onRun,
  children,
}: {
  at: Record<"box" | "pane", React.RefObject<HTMLElement | null>> & { view: React.RefObject<EditorView | null> }
  /** Without it the tools are closed. */
  state?: EditorState
  labels: EditorLabels
  onRun: (command: Command) => void
  children: React.ReactNode
}) {
  const tools = React.useRef<HTMLDivElement>(null)
  const selection = state && !state.selection.empty && state.selection instanceof TextSelection ? state.selection : null
  React.useLayoutEffect(() => {
    if (!selection) return float(tools.current!, false)
    const [origin, seen] = [box.current!.getBoundingClientRect(), pane.current!.getBoundingClientRect()]
    const [from, to] = [view.current!.coordsAtPos(selection.from), view.current!.coordsAtPos(selection.to)]
    const { offsetWidth: width, offsetHeight: height } = tools.current!
    const middle = Math.abs(from.top - to.top) < 4 ? (from.left + to.left) / 2 : from.left
    const top = from.top - height - 8 > seen.top ? from.top - height - 8 : to.bottom + 8
    float(tools.current!, true, {
      left: `${Math.max(8, Math.min(middle - origin.left - width / 2, origin.width - width - 8))}px`,
      top: `${top - origin.top}px`,
    })
  }, [view, box, pane, selection])
  const has = (mark: "bold" | "italic") =>
    Boolean(selection && state!.doc.rangeHasMark(selection.from, selection.to, schema.marks[mark]!))
  const { paragraph, heading, bullet_list, list_item } = schema.nodes
  const isHeading = selection?.$from.parent.type === heading
  const isList = selection ? selection.$from.depth > 1 && selection.$from.node(-1).type === list_item : false
  const tool = (name: string, icon: React.ReactNode, isOn: boolean, command: Command) => (
    <Button
      size="icon-sm"
      variant="ghost"
      className="text-foreground transition aria-pressed:bg-bed motion-reduce:transition-none"
      aria-label={name}
      aria-pressed={isOn}
      onClick={() => onRun(command)}
    >
      {icon}
    </Button>
  )
  return (
    <div
      ref={(element) => {
        tools.current = element
        return glass(element)
      }}
      data-slot="editor-tools"
      role="toolbar"
      aria-label={labels.tools}
      inert
      onMouseDown={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (event.key === "Escape") view.current!.focus()
      }}
      className={cn(
        "floating absolute z-30 flex w-max max-w-[calc(100%-1rem)] flex-wrap items-center gap-0.5 rounded-xl p-1 text-popover-foreground",
        floats,
      )}
    >
      {tool(labels.bold, <BoldIcon />, has("bold"), toggleMark(schema.marks.bold!))}
      {tool(labels.italic, <ItalicIcon />, has("italic"), toggleMark(schema.marks.italic!))}
      {tool(
        labels.heading,
        <HeadingIcon />,
        isHeading,
        isHeading ? setBlockType(paragraph!) : setBlockType(heading!, { level: 2 }),
      )}
      {tool(labels.list, <ListIcon />, isList, isList ? liftListItem(list_item!) : wrapInList(bullet_list!))}
      {children}
    </div>
  )
}

/** The people who can be called with an @. */
function EditorPeople({
  calls: { listRef, id, shown, isListed, at, setAt, choose },
  label,
  face,
}: {
  calls: ReturnType<typeof useEditorPeople<EditorPerson>>
  label: string
  face: (person: EditorPerson) => React.ReactNode
}) {
  return (
    <div
      ref={(element) => {
        listRef.current = element
        return glass(element)
      }}
      id={id}
      data-slot="editor-people"
      role="listbox"
      aria-label={label}
      inert
      className={cn("floating absolute isolate z-30 w-52 rounded-2xl p-1.5 text-sm text-popover-foreground", floats)}
    >
      <span
        ref={smoothPlate}
        aria-hidden="true"
        data-under="[data-highlighted]"
        className="absolute -z-1 rounded-lg bg-bed opacity-0 transition-opacity duration-100 data-on:opacity-100 motion-reduce:transition-none"
      />
      {shown.map((person, index) => (
        <div
          key={person.id}
          id={`${id}-${index}`}
          role="option"
          aria-selected={index === at}
          data-highlighted={index === at ? "" : undefined}
          className="flex min-h-(--control-height) cursor-default items-center gap-(--space-item) rounded-lg px-2 font-medium"
          onPointerMove={() => setAt(index)}
          onPointerDown={(event) => {
            event.preventDefault()
            event.stopPropagation()
            if (isListed) choose(person)
          }}
        >
          {face(person)}
          {person.name}
        </div>
      ))}
    </div>
  )
}

/** The source of the text. Its signs step back, so that the words can be read between them. */
function EditorSource({
  kind,
  doc,
  label,
  readOnly,
  className,
  flushRef,
  onSourceChange,
}: {
  /** Without one the source is closed. */
  kind?: SourceKind
  doc?: Node
  label: string
  readOnly: boolean
  className: string
  flushRef: React.RefObject<() => void>
  /** Gets what is written now, and the document as it was before. Gives back what became of it. */
  onSourceChange: (content: EditorContent, before: Node) => Node
}) {
  const [draft, setDraft] = React.useState<{ kind: SourceKind; text: string; doc: Node; before: Node }>()
  // Another text, or somebody else has changed it.
  if (kind && doc && (draft?.kind !== kind || draft.doc !== doc))
    setDraft({ kind, text: sourceOf(doc, kind), doc, before: doc })
  /** What is written and not yet in the text. */
  const waiting = React.useRef<{ text: string; kind: SourceKind; before: Node; timer: ReturnType<typeof setTimeout> }>(
    undefined,
  )
  React.useLayoutEffect(() => {
    flushRef.current = () => {
      if (!waiting.current) return
      const { text, kind, before, timer } = waiting.current
      clearTimeout(timer)
      waiting.current = undefined
      const doc = onSourceChange(contentOf(text, kind), before)
      setDraft((now) => (now?.kind === kind ? { ...now, doc } : now))
    }
  })
  React.useEffect(() => () => flushRef.current(), [flushRef, kind])
  const parts = React.useMemo(() => (draft ? cutSigns(draft.text, draft.kind) : []), [draft])
  const look = "font-mono text-[0.88em] leading-[1.75] whitespace-pre-wrap wrap-anywhere [grid-area:1/1]"
  const dir = draft?.kind === "html" ? "ltr" : "auto"
  return (
    <div
      data-slot="editor-source"
      inert={!kind}
      className={cn("absolute inset-0", scrolls, !kind && "invisible opacity-0")}
    >
      <div className={cn("grid min-h-full", column, className)}>
        {/* No <pre>: a browser drops the new line that one begins with. */}
        <div aria-hidden="true" dir={dir} className={look}>
          {parts.map(({ text, isSign }, index) => (
            <span key={index} className={isSign ? "text-muted-foreground" : undefined}>
              {text}
            </span>
          ))}
          {/* The last line counts, also while it is empty. */}
          {"\n"}
        </div>
        <textarea
          aria-label={label}
          dir={dir}
          readOnly={readOnly}
          spellCheck={false}
          autoCapitalize="off"
          value={draft?.text ?? ""}
          onChange={({ target: { value: text } }) => {
            const { kind, before } = draft!
            setDraft({ ...draft!, text })
            clearTimeout(waiting.current?.timer)
            // Half a tag waits for its end.
            const timer = setTimeout(() => {
              if (!isHalf(text, kind)) flushRef.current()
            }, 350)
            waiting.current = { text, kind, before, timer }
          }}
          onBlur={() => flushRef.current()}
          className={cn(
            look,
            "resize-none overflow-hidden bg-transparent text-transparent caret-foreground outline-hidden",
          )}
        />
      </div>
    </div>
  )
}

/** A text that people and agents write together. Words glide when it changes, an agent only suggests, and every sentence knows who wrote it. */
function Editor({
  ref,
  className,
  label,
  defaultValue,
  onValueChange,
  people,
  me,
  suggestions = none,
  onAnswer,
  asks = none,
  onMention,
  version,
  source,
  labels,
  ...props
}: EditorProps) {
  const box = React.useRef<HTMLDivElement>(null)
  const pane = React.useRef<HTMLDivElement>(null)
  const host = React.useRef<HTMLDivElement>(null)
  const layer = React.useRef<HTMLDivElement>(null)
  const beds = React.useRef<HTMLDivElement>(null)
  const hands = React.useRef<HTMLDivElement>(null)
  const grip = React.useRef<HTMLButtonElement>(null)
  const card = React.useRef<HTMLDivElement>(null)
  const view = React.useRef<EditorView>(null)
  /** The text as it is now, also while another version is shown. */
  const now = React.useRef<EditorState>(undefined)
  const isPast = React.useRef(false)
  const [state, setState] = React.useState<EditorState>()
  const [last, setLast] = React.useState<{ offer: Offer; isYes: boolean }>()
  const [note, setNote] = React.useState<string>()
  const [isMarked, setIsMarked] = React.useState(false)
  const [isPressed, setIsPressed] = React.useState(false)
  const [hasFocus, setHasFocus] = React.useState(false)
  const known = React.useRef(new Set<string>())
  const asked = React.useRef(0)
  const actions = React.useRef({
    onKey: (_: KeyboardEvent): boolean => false,
    onUndo: (): boolean => false,
    onMove: (_: 1 | -1): boolean => false,
    onClick: (_pos: number, _target: Element) => {},
    onValueChange,
    onAnswer,
  })
  const first = React.useRef(defaultValue)
  /** Takes over what somebody has just written in the source. */
  const flush = React.useRef(() => {})
  /** The text stands behind another version or its source, and cannot be changed itself. */
  const isAway = Boolean(version ?? source)

  const personOf = (id?: string) => people.find((one) => one.id === id)
  const agent = people.find((one) => one.isAgent)
  const face = (person: EditorPerson | undefined, busy = false) =>
    person && (
      <Avatar kind={person.isAgent ? "agent" : "person"} size="sm" tone={person.tone} cut={person.cut} busy={busy}>
        {person.image && <AvatarImage src={person.image} />}
        <AvatarFallback>{person.short}</AvatarFallback>
      </Avatar>
    )

  /** Every change of the text goes through here. */
  const commit = React.useCallback((tr: Transaction) => {
    const [editor, before] = [view.current!, now.current!]
    const next = before.apply(tr)
    if (next === before) return
    now.current = next
    // The source may hand over its last words when the editor is gone already.
    if (!isPast.current && !editor.isDestroyed) {
      if (tr.docChanged) stopWords(editor.dom)
      editor.updateState(next)
    }
    if ((tr.docChanged || tr.selectionSet) && !tr.getMeta("settled")) setLast(undefined)
    setState(next)
    if (next.doc !== before.doc) actions.current.onValueChange?.(next.doc.toJSON() as EditorDocument)
    const removed = (tr.getMeta(offers) as { remove?: string[] } | undefined)?.remove
    for (const { id } of offers.getState(before)!.items)
      if (!removed?.includes(id) && !offers.getState(next)!.items.some((one) => one.id === id))
        actions.current.onAnswer?.(id, "lost")
  }, [])

  React.useLayoutEffect(() => {
    now.current = EditorState.create({
      doc: now.current?.doc ?? nodeOf(first.current),
      plugins: live(me, { onUndo: () => actions.current.onUndo(), onMove: (by) => actions.current.onMove(by) }),
    })
    known.current = new Set()
    isPast.current = false
    const editor = new EditorView(host.current!, {
      state: now.current,
      editable: () => !isPast.current,
      handleKeyDown: (_, event) => actions.current.onKey(event),
      handleClick: (_, pos, event) => {
        actions.current.onClick(pos, event.target as Element)
        return false
      },
      dispatchTransaction: (tr) => {
        if (isPast.current) editor.updateState(editor.state.apply(tr))
        else commit(tr)
      },
    })
    view.current = editor
    setState(now.current)
    return () => {
      stopWords(editor.dom)
      editor.destroy()
    }
  }, [commit, me])
  React.useLayoutEffect(() => {
    view.current!.setProps({
      attributes: {
        class: cn(prose, "outline-hidden"),
        tabindex: "0",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
      },
    })
  }, [label, me])

  /** Whatever changes the text, its words glide. */
  const glide = React.useCallback((run: () => void) => {
    const before = wordsOf(view.current!.dom)
    run()
    glideWords(view.current!.dom, layer.current!, before)
  }, [])
  const scrollTo = React.useCallback((place: Place) => {
    if (isPast.current) return
    const [top, bottom] = [view.current!.coordsAtPos(place.from).top, view.current!.coordsAtPos(place.to).bottom]
    const seen = pane.current!.getBoundingClientRect()
    const by = top < seen.top + 32 ? top - seen.top - 72 : bottom > seen.bottom - 190 ? bottom - seen.bottom + 210 : 0
    if (by) pane.current!.scrollBy({ top: by, behavior: still() ? "auto" : "smooth" })
  }, [])

  const { items, active, busy } = (state && offers.getState(state)) ?? {
    items: none as Offer[],
    active: null,
    busy: null,
  }
  const item = items.find((one) => one.id === active)
  const activate = (id: string | null) => {
    commit(tell(now.current!.tr, { active: id }))
    const next = offers.getState(now.current!)!.items.find((one) => one.id === id)
    if (next) scrollTo(next)
  }
  const settle = (isYes: boolean) => {
    if (!item) return
    const rest = items.filter((one) => one !== item)
    const next = rest.find((one) => one.from > item.from) ?? rest[0]
    glide(() => {
      const tr = tell(closeHistory(now.current!.tr), { remove: [item.id], active: next?.id ?? null })
      if (isYes) apply(tr, item.ops, { who: item.by ?? agent?.id ?? me, ok: me })
      commit(tr.setMeta("signed", true).setMeta("settled", true))
    })
    setLast({ offer: item, isYes })
    onAnswer?.(item.id, isYes ? "accepted" : "refused")
    const place = offers.getState(now.current!)!.items.find((one) => one.id === next?.id)
    if (place) scrollTo(place)
    else if (card.current!.contains(document.activeElement)) view.current!.focus()
  }
  const unsettle = () => {
    if (!last) return false
    const { offer, isYes } = last
    glide(() => {
      if (isYes) undo(now.current!, (tr) => commit(tr.setMeta("settled", true)))
      commit(tell(now.current!.tr, { add: [offer], active: offer.id }))
    })
    setLast(undefined)
    onAnswer?.(offer.id, "open")
    scrollTo(offer)
    return true
  }
  const ask = async ({ by, run }: EditorAsk) => {
    const { doc, selection } = now.current!
    const { from } = selection
    commit(now.current!.tr.setSelection(TextSelection.create(doc, from)))
    const open = items.find((one) => from >= one.from && from < one.to)
    if (open) return activate(open.id)
    const sentence = sentenceAt(doc, from)
    if (!sentence) return
    const id = `ask-${++asked.current}`
    setNote(undefined)
    setLooker(by)
    commit(tell(now.current!.tr, { busy: { from: sentence.from, to: sentence.to }, active: null }))
    const editor = view.current!
    const answer = await run(sentence.text).catch((error: unknown) => {
      console.error(error)
      return { note: labels.failed }
    })
    // By then somebody may ask for something else, or have deleted the sentence.
    if (editor.isDestroyed || id !== `ask-${asked.current}`) return
    const place = offers.getState(now.current!)!.busy
    const offer =
      place && "new" in answer
        ? offerOf(now.current!.doc, { ...answer, id, by, old: sentence.text }, place.from)
        : undefined
    glide(() => commit(tell(now.current!.tr, { busy: null, ...(offer && { add: [offer], active: id }) })))
    if (!("note" in answer)) return
    setNote(answer.note)
    await wait(3200)
    if (id === `ask-${asked.current}`) setNote(undefined)
  }
  const [looker, setLooker] = React.useState<string>()

  /* What the app adds to the suggestions or takes away. */
  React.useEffect(() => {
    const added = suggestions.filter((one) => !known.current.has(one.id))
    const removed = [...known.current].filter((id) => !suggestions.some((one) => one.id === id))
    known.current = new Set(suggestions.map((one) => one.id))
    if (added.length + removed.length === 0) return
    const { doc } = now.current!
    const open = offers.getState(now.current!)!
    const add = added.map((one) => offerOf(doc, one)).filter((one) => one !== undefined)
    const gone = removed.filter((id) => open.items.some((one) => one.id === id))
    if (add.length + gone.length > 0) {
      // Nobody is pulled away from what they write.
      const next =
        open.active === null && !view.current!.hasFocus() ? add.toSorted((a, b) => a.from - b.from)[0] : undefined
      glide(() => commit(tell(now.current!.tr, { add, remove: gone, ...(next && { active: next.id }) })))
      if (next) scrollTo(next)
    }
    for (const { id } of added) if (!add.some((one) => one.id === id)) onAnswer?.(id, "lost")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestions, me])

  /* Another day. */
  React.useLayoutEffect(() => {
    if (!version && !isPast.current) return
    glide(() => {
      isPast.current = Boolean(version)
      view.current!.updateState(version ? past(nodeOf(version.document), version.fresh ?? []) : now.current!)
      setState(now.current)
    })
  }, [version, glide])

  /** Another text takes the place of this one. Suggestions stay with the sentences that are still there. */
  const exchange = React.useCallback(
    (next: Node) => {
      const tr = closeHistory(now.current!.tr)
      const open = offers.getState(now.current!)!.items
      turnInto(tr, next)
      const items = open.map((one) => offerOf(tr.doc, one.suggestion, one.from)).filter((one) => one !== undefined)
      commit(tell(tr, { items, active: null }).setMeta("signed", true))
    },
    [commit],
  )
  React.useImperativeHandle(
    ref,
    () => ({
      insert(content, author) {
        flush.current()
        glide(() =>
          commit(
            closeHistory(now.current!.tr)
              .insert(now.current!.doc.content.size, nodesOf(content, author))
              .setMeta("signed", true),
          ),
        )
        pane.current!.scrollTo({ top: pane.current!.scrollHeight, behavior: still() ? "auto" : "smooth" })
      },
      replace(content) {
        glide(() => {
          isPast.current = false
          exchange(nodeOf(content))
          // The same text is no change, and the older version may still be drawn.
          view.current!.updateState(now.current!)
        })
      },
      focus: () => view.current!.focus(),
    }),
    [commit, glide, exchange],
  )

  const under = isAway ? undefined : (item ?? busy ?? undefined)
  useEditorBeds({ view, box, beds, hands }, { state, version, item, under, isMarked, people })

  const selection = state?.selection
  const run = (command: Command) => {
    glide(() => command(now.current!, commit))
    view.current!.focus()
  }
  const calls = useEditorPeople(
    { view, now, box, pane },
    { selection: hasFocus && !isAway ? selection : undefined, people, me, commit, onMention },
  )
  const { blocks, held, showGrip, move, moveBy } = useEditorBlocks({ view, now, box, grip }, commit, isAway)

  React.useLayoutEffect(() => {
    actions.current = {
      onValueChange,
      onAnswer,
      onUndo: unsettle,
      onMove: (by) => moveBy(now.current!.selection.$from.index(0), by),
      onClick: (pos, target) => {
        const id =
          target.closest<HTMLElement>("[data-offer]")?.dataset.offer ??
          items.find((one) => pos >= one.from && pos <= one.to)?.id
        if (id !== undefined && id !== active) activate(id)
      },
      onKey: calls.onKey,
    }
  })
  // A finger cannot hover, so the handle stands beside the paragraph with the cursor.
  React.useEffect(() => {
    if (hasFocus && state && matchMedia("(pointer: coarse)").matches) showGrip(state.selection.$from.index(0))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, hasFocus])

  const author =
    hasFocus && selection && !isAway
      ? sentencesOf(state!.doc, { from: selection.$from.start(), to: selection.$from.end() }).find(
          (one) => selection.from >= one.from && selection.from <= one.to,
        )
      : undefined
  const writer = personOf(author?.who)
  const older = React.useMemo(() => version && nodeOf(version.document), [version])
  const shown = older ?? state?.doc
  const room = agent ? "pt-3 pb-52" : "pt-8 pb-12"
  const line = version
    ? ""
    : last
      ? last.isYes
        ? labels.accepted
        : labels.refused
      : writer
        ? labels.wrote(writer, personOf(author?.ok))
        : ""
  return (
    <div data-slot="editor" className={cn("flex min-h-0 min-w-0 flex-1 flex-col", className)} {...props}>
      {agent && (
        <div
          data-slot="editor-bar"
          className="flex flex-col-reverse gap-x-4 gap-y-2 px-4 pt-3 pb-2 text-sm sm:flex-row sm:items-center sm:px-6"
        >
          <div className="flex h-(--control-height-sm) min-w-0 items-center gap-2 text-muted-foreground sm:flex-1">
            <p ref={smoothText} role="status" className="truncate">
              {line}
            </p>
            <Button
              size="sm"
              variant="link"
              inert={!last || Boolean(version)}
              className={cn("px-1 transition motion-reduce:transition-none", (!last || version) && "opacity-0")}
              onClick={unsettle}
            >
              {labels.undo}
            </Button>
          </div>
          {/* In one line at any width, so that the text below never moves. */}
          <div className="flex min-w-0 items-center justify-between gap-4">
            <Button
              size="sm"
              variant="outline"
              aria-pressed={Boolean(item)}
              disabled={isAway || items.length === 0}
              onClick={() => activate(item ? null : (items[0]?.id ?? null))}
              className="min-w-0 shrink tabular-nums"
            >
              <span ref={smoothText} className="truncate">
                {labels.open(items.length)}
              </span>
            </Button>
            <label className="flex h-(--control-height-sm) shrink-0 items-center gap-2 font-medium">
              <Switch checked={isMarked} onCheckedChange={setIsMarked} disabled={Boolean(source)} />
              <span
                className={cn("transition-opacity duration-200 motion-reduce:transition-none", source && "opacity-50")}
              >
                {labels.written}
              </span>
            </label>
          </div>
        </div>
      )}
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={pane}
          data-scroll=""
          inert={Boolean(source)}
          className={cn("min-h-0 flex-1", scrolls, source && "invisible opacity-0")}
          onPointerMove={(event) => {
            if (event.buttons || event.pointerType === "touch") return
            const index = blocks().findIndex((one) => event.clientY < one.getBoundingClientRect().bottom + 4)
            if (index >= 0) showGrip(index)
          }}
          onPointerLeave={(event) => {
            if (!event.buttons && event.pointerType !== "touch") float(grip.current!, false)
          }}
        >
          <div
            ref={box}
            data-marked={isMarked ? "" : undefined}
            className={cn("relative isolate min-h-full", column, room)}
            onFocus={() => setHasFocus(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false)
            }}
            onPointerDown={(event) => {
              // Below the text there is room to write on, also after a table.
              if (
                event.target !== event.currentTarget ||
                version ||
                event.clientY < view.current!.dom.getBoundingClientRect().bottom
              )
                return
              event.preventDefault()
              const { doc, tr } = now.current!
              if (doc.lastChild!.type !== schema.nodes.paragraph)
                tr.insert(doc.content.size, schema.nodes.paragraph!.create())
              commit(tr.setSelection(TextSelection.atEnd(tr.doc)))
              view.current!.focus()
            }}
          >
            <div
              ref={beds}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-clip transition-opacity duration-150 in-data-lifted:opacity-0 motion-reduce:transition-none"
            />
            <div
              ref={hands}
              aria-hidden="true"
              className="transition-opacity duration-150 in-data-lifted:opacity-0 motion-reduce:transition-none"
            />
            <div
              ref={host}
              data-slot="editor-text"
              onPointerDown={() => {
                setIsPressed(true)
                for (const end of ["pointerup", "pointercancel"])
                  addEventListener(end, () => setIsPressed(false), { once: true })
              }}
            />
            <div ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-0 *:z-10" />
            <Button
              ref={grip}
              size="icon-sm"
              variant="ghost"
              aria-label={labels.move}
              title={labels.move}
              inert
              className="absolute start-1 z-20 cursor-grab touch-none opacity-0 transition-[top,opacity,background-color,color] duration-150 active:scale-100! active:cursor-grabbing data-on:opacity-100 motion-reduce:transition-none sm:start-3"
              onPointerDown={(event) => {
                if (event.button !== 0) return
                event.preventDefault()
                stopWords(view.current!.dom)
                liftBlock(event, {
                  pane: pane.current!,
                  box: box.current!,
                  layer: layer.current!,
                  blocks,
                  index: held.current,
                  className: cn(prose, "rounded-xl bg-plate shadow-float"),
                  onDrop: (target, tops) => move(held.current, target, tops),
                  onEnd: showGrip,
                })
              }}
              onKeyDown={(event) => {
                const by = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0
                if (!by) return
                event.preventDefault()
                moveBy(held.current, by)
              }}
            >
              <GripIcon />
            </Button>
            <EditorTools
              at={{ view, box, pane }}
              state={hasFocus && !isPressed && !isAway ? state : undefined}
              labels={labels}
              onRun={run}
            >
              {asks.map((one) => (
                <Button
                  key={one.label}
                  size="sm"
                  variant="ghost"
                  className="ps-1.5 text-foreground"
                  onClick={() => void ask(one)}
                >
                  {face(personOf(one.by))}
                  {one.label}
                </Button>
              ))}
            </EditorTools>
            <EditorPeople calls={calls} label={labels.people} face={face} />
          </div>
        </div>
        <EditorSource
          kind={source}
          doc={shown}
          label={label}
          readOnly={Boolean(version)}
          className={room}
          flushRef={flush}
          onSourceChange={(content, before) => {
            const next = rewrite(before, content, { who: me })
            if (!next.eq(now.current!.doc)) exchange(next)
            return now.current!.doc
          }}
        />
        {/* It stays in one place, so that the hand does too. Only the sentences come and go. */}
        {agent && (
          <div
            ref={card}
            className="pointer-events-none absolute inset-x-3 bottom-3 z-30 flex justify-center *:pointer-events-auto"
          >
            <Suggestions
              suggestions={items.map((one) => one.suggestion)}
              value={isAway ? null : (item?.id ?? null)}
              onValueChange={activate}
              onAccept={() => settle(true)}
              onRefuse={() => settle(false)}
              face={face(personOf(item ? item.by : looker) ?? agent, Boolean(busy))}
              note={isAway ? undefined : busy ? labels.looking : note}
              labels={labels.suggestions}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export {
  documentOf,
  Editor,
  type EditorAnswer,
  type EditorAsk,
  type EditorContent,
  type EditorDocument,
  type EditorHandle,
  type EditorLabels,
  type EditorPerson,
  type EditorProps,
  type EditorVersion,
  htmlOf,
  markdownOf,
  type Suggestion as EditorSuggestion,
  versionsOf,
}
