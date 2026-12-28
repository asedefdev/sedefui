import type { CheckId, Severity } from "@sedef/rules"
import type { Program } from "oxc-parser"
import type { Element } from "./jsx-tree"

/** One file, read once for all checks. */
export interface CheckContext {
  code: string
  program: Program
  elements: Element[]
}
/** A finding before it gets its line, message and fix. */
export interface RawFinding {
  check: CheckId
  start: number
  /** Overrides the check's own severity when the file does not show enough to be sure. */
  severity?: Severity
  /** Added to the message, such as the class that was found. */
  detail?: string
  /** Overrides the check's own fix when the file shows a more exact one. */
  fix?: string
}
/** Looks at one file and returns every place that breaks its rule. */
export type Check = (context: CheckContext) => RawFinding[]
