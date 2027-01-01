"use client"

import * as React from "react"
import { cn } from "cn"

import { scaleOf } from "@/registry/sedef/lib/beds"
import { CheckIcon, CopyIcon } from "@/registry/sedef/lib/icons"
import { type Block, blocksOf, type Piece, readable } from "@/registry/sedef/lib/markdown"
import { markCalls, withoutHalfCall } from "@/registry/sedef/lib/markdown-mentions"
import { prose } from "@/registry/sedef/lib/prose"
import { sides, watchSides } from "@/registry/sedef/lib/sides"
import { Button } from "@/registry/sedef/ui/button"
import { Mention, type MentionedPerson } from "@/registry/sedef/ui/mention"

/** How the app draws what is its own. */
interface Drawing {
  /** Those whose names become chips when the text calls them with an @. An @ in code or in a link stays as it is. */
  mentions?: MentionedPerson[]
  /** One id for each call, in the order of the text. It tells two people with the same name apart. */
  called?: string[]
  /** Draws a name in another way, such as with the link of a router: <Mention face={…} render={<Link href="…" />}>{name}</Mention> */
  renderMention?: (person: MentionedPerson, name: string) => React.ReactNode
  /** Draws a link in another way, such as with a router. Return undefined to leave one as it is. */
  renderLink?: (link: { href: string; children: React.ReactNode }) => React.ReactNode
}
type RichTextProps = Omit<React.ComponentProps<"div">, "children"> &
  Drawing & {
    /** Markdown. HTML in it stays text, and a picture becomes a link. */
    text: string
    /** It is still being written. Give the text as far as it has come, again and again. */
    busy?: boolean
    /** Names the button that copies a piece of code. */
    copyLabel: string
    /** The highest heading level that fits the page around it. */
    heading?: 2 | 3 | 4 | 5 | 6
  }

const word = "transition-opacity duration-300 ease-out motion-reduce:transition-none starting:opacity-0"
function Words({ all, mentions, renderMention, renderLink }: { all: Piece[] } & Drawing) {
  return all.map((piece, index) => {
    const person = piece.person === undefined ? undefined : mentions?.find(({ id }) => id === piece.person)
    let words: React.ReactNode = piece.text.split(/(\s+)/).map((one, at) =>
      /\S/.test(one) ? (
        <span key={at} data-word="" className={word}>
          {one}
        </span>
      ) : (
        one
      ),
    )
    if (person)
      words = (
        <span data-word="" className={word}>
          {renderMention?.(person, piece.text) ?? (
            <Mention face={person.face} href={person.href}>
              {piece.text}
            </Mention>
          )}
        </span>
      )
    if (piece.code) words = <code>{words}</code>
    if (piece.italic) words = <em>{words}</em>
    if (piece.bold) words = <strong>{words}</strong>
    if (piece.href)
      words = renderLink?.({ href: piece.href, children: words }) ?? (
        <a
          href={piece.href}
          className="rounded-sm outline-hidden transition focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
        >
          {words}
        </a>
      )
    return <React.Fragment key={index}>{words}</React.Fragment>
  })
}

function Code({ text, copyLabel }: { text: string; copyLabel: string }) {
  const [isCopied, setIsCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch (error) {
      return console.error(error)
    }
    setIsCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setIsCopied(false), 1500)
  }
  const icon = "transition duration-200 motion-reduce:transition-none"
  return (
    <div data-slot="rich-text-code" className="group/code relative" dir="ltr">
      {/* As a grid, it asks for no room of its own, so a long line never widens what it stands in. */}
      <pre className="grid grid-cols-1 transition has-focus-visible:ring-2 has-focus-visible:ring-ring motion-reduce:transition-none">
        {/* The space around it stays when a long line scrolls. */}
        <code ref={watchSides} tabIndex={0} className={cn("block outline-hidden", sides)}>
          <span className="block w-max min-w-full">
            {text.split("\n").map((line, index) => (
              <span key={index} data-word="" className={cn("block", word)}>
                {line || " "}
              </span>
            ))}
          </span>
        </code>
      </pre>
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label={copyLabel}
        onClick={copy}
        className="absolute end-1 top-1 bg-bed opacity-0 transition group-hover/code:opacity-100 focus-visible:opacity-100 motion-reduce:transition-none pointer-coarse:opacity-100"
      >
        <span className="grid *:[grid-area:1/1]">
          <CopyIcon className={cn(icon, isCopied && "scale-50 opacity-0")} />
          <CheckIcon className={cn(icon, !isCopied && "scale-50 opacity-0")} />
        </span>
      </Button>
    </div>
  )
}

interface PartProps extends Omit<Drawing, "called"> {
  block: Block
  copyLabel: string
  heading: number
}
/** Only the part that grows is drawn again. */
const Part = React.memo(
  function Part({ block, ...rest }: PartProps): React.ReactNode {
    if (block.type === "heading") {
      const Tag = `h${Math.max(rest.heading, block.level)}` as "h2"
      return (
        <Tag data-level={block.level}>
          <Words all={block.text} {...rest} />
        </Tag>
      )
    }
    if (block.type === "paragraph")
      return (
        <p>
          <Words all={block.text} {...rest} />
        </p>
      )
    if (block.type === "code") return <Code text={block.text} copyLabel={rest.copyLabel} />
    if (block.type === "line") return <hr />
    if (block.type === "quote")
      return (
        <blockquote>
          <Parts blocks={block.blocks} {...rest} />
        </blockquote>
      )
    if (block.type === "list") {
      const items = block.items.map((item, index) => (
        <li key={index}>
          <Words all={item.text} {...rest} />
          <Parts blocks={item.blocks} {...rest} />
        </li>
      ))
      return block.ordered ? <ol start={block.start}>{items}</ol> : <ul>{items}</ul>
    }
    return (
      <table>
        <thead>
          <tr>
            {block.head.map((cell, index) => (
              <th key={index} scope="col">
                <Words all={cell} {...rest} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, column) => (
                <td key={column}>
                  <Words all={cell} {...rest} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    )
  },
  (a, b) =>
    a.block.raw === b.block.raw &&
    a.block.type === b.block.type &&
    a.copyLabel === b.copyLabel &&
    a.heading === b.heading &&
    // Apps write these in place, so they are new each time. Only a part that has a name or a link in it has to follow.
    (!a.block.raw.includes("@") || (a.mentions === b.mentions && a.renderMention === b.renderMention)) &&
    (!/\]\(|https?:/i.test(a.block.raw) || a.renderLink === b.renderLink),
)
const Parts = ({ blocks, ...rest }: { blocks: Block[] } & Omit<PartProps, "block">) =>
  blocks.map((block, index) => <Part key={index} block={block} {...rest} />)

/** Markdown, also while it is being written. Whole words appear, so no line breaks anew, and light passes only over the line that is being written. */
function RichText({
  className,
  text,
  busy = false,
  copyLabel,
  heading = 2,
  mentions,
  called,
  renderMention,
  renderLink,
  ...props
}: RichTextProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const line = React.useRef<HTMLSpanElement>(null)
  const shown = busy ? withoutHalfCall(readable(text), mentions ?? []) : text
  const plain = React.useMemo(() => blocksOf(shown), [shown])
  const blocks = React.useMemo(() => markCalls(plain, mentions ?? [], called), [plain, mentions, called])
  React.useLayoutEffect(() => {
    const [own, light] = [root.current!, line.current!]
    if (!busy) return
    const lay = () => {
      const last = [...own.querySelectorAll<HTMLElement>("[data-word]")].at(-1)
      if (!last) return
      const place = light.parentElement!
      const scale = scaleOf(place)
      const [origin, box] = [place.getBoundingClientRect(), last.getBoundingClientRect()]
      const row = (last.closest("tr,li,p,h2,h3,h4,h5,h6") ?? last).getBoundingClientRect()
      // A row of a table has room before its first word already.
      const room = last.closest("table") ? 0 : 6
      const isRtl = getComputedStyle(last).direction === "rtl"
      const [from, to] = isRtl
        ? [box.left - 6 * scale, row.right + room * scale]
        : [row.left - room * scale, box.right + 6 * scale]
      const isNew = !light.style.top
      if (isNew) light.style.transition = "none"
      Object.assign(light.style, {
        left: `${(from - origin.left) / scale}px`,
        width: `${(to - from) / scale}px`,
        top: `${(box.top - origin.top) / scale - 2}px`,
        height: `${box.height / scale + 4}px`,
      })
      if (isNew) {
        void light.offsetWidth
        light.style.transition = ""
      }
    }
    lay()
    // Another density or width moves the line, too.
    const size = new ResizeObserver(lay)
    size.observe(own)
    return () => size.disconnect()
  }, [blocks, busy])
  return (
    <div data-slot="rich-text" aria-busy={busy || undefined} className={cn("relative isolate", className)} {...props}>
      {/* While the text gets narrower, the light is still on its way. It must not make the page wider. */}
      <span aria-hidden="true" className="pointer-events-none absolute -inset-2 overflow-clip">
        <span
          ref={line}
          data-slot="rich-text-line"
          data-busy={busy ? "" : undefined}
          className={cn(
            "nacre-wait absolute -z-1 rounded-md bg-bed opacity-0 transition-[left,width,top,height,opacity] duration-200 ease-out motion-reduce:transition-none",
            busy && blocks.length > 0 && "opacity-100",
          )}
        />
      </span>
      <div ref={root} className={prose}>
        <Parts
          blocks={blocks}
          copyLabel={copyLabel}
          heading={heading}
          mentions={mentions}
          renderMention={renderMention}
          renderLink={renderLink}
        />
      </div>
    </div>
  )
}

export { RichText, type RichTextProps }
