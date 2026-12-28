import type { Comment } from "oxc-parser"

/** A comment that allows one break of a rule, with the reason for it. */
export interface Ignore {
  check: string
  reason: string
  start: number
  end: number
}

/** Reads "sedef-ignore <check>: <reason>" comments. Each one covers the next line, or the opening tag that starts there. */
export function readIgnores(comments: Comment[]): Ignore[] {
  return comments.flatMap((comment) => {
    const match = comment.value.match(/^\s*sedef-ignore\s+([\w-]+)\s*(?::(.*))?$/s)
    return match?.[1]
      ? [{ check: match[1], reason: (match[2] ?? "").trim(), start: comment.start, end: comment.end }]
      : []
  })
}
