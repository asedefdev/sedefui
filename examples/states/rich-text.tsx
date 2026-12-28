"use client"

import { RichText } from "@/registry/sedef/ui/rich-text"
import { pages } from "../writing"

const all = `# First heading

A paragraph with **bold**, *slanted* and \`code\`, and a [link](/). ![A picture](/picture.png) is a link, too.

## Second heading

1. One
2. Two
   - deeper
   - and next to it
3. Three

### Third heading

> Somebody said this.

| Size | Price | Left |
| --- | --- | --- |
| 160 cm | €840 | 12 |
| 180 cm | €920 | 3 |

\`\`\`ts
const table = { size: 180, seats: 6 }
export default table
\`\`\`

---

The end.`

export function RichTextStates({ long }: { long: boolean }) {
  const { answer, asks } = pages[long ? "tr" : "en"]
  const box = "rounded-2xl bg-card p-(--space-inset) text-sm shadow-raised"
  const writing = answer.slice(0, answer.indexOf("| 11"))
  return (
    <div className="grid gap-6 sm:grid-cols-2" lang={long ? "tr" : undefined}>
      <div className={box}>
        <RichText text={all} copyLabel="Copy" />
      </div>
      <div className="flex flex-col gap-6">
        <div className={box}>
          <RichText text={writing} busy copyLabel="Copy" />
        </div>
        <div className={box}>
          <RichText text={asks[1]!.answer} copyLabel="Copy" />
        </div>
        <div className={box}>
          <RichText text={asks[0]!.answer.slice(0, 40)} busy copyLabel="Copy" />
        </div>
      </div>
    </div>
  )
}
