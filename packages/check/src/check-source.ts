import { type CheckId, checks, type Severity } from "@sedef/rules"
import { parseSync } from "oxc-parser"
import { confirmDestructive } from "./checks/confirm-destructive"
import { dialogTitle } from "./checks/dialog-title"
import { disabledReason } from "./checks/disabled-reason"
import { fieldLabel } from "./checks/field-label"
import { iconButtonName } from "./checks/icon-button-name"
import { noRawElement } from "./checks/no-raw-element"
import { noRawValues } from "./checks/no-raw-values"
import { noticeParts } from "./checks/notice-parts"
import { requiresPart } from "./checks/requires-part"
import { runPause } from "./checks/run-pause"
import { singlePrimary } from "./checks/single-primary"
import type { Check, CheckContext } from "./context"
import { readIgnores } from "./ignore"
import { readImports } from "./imports"
import { descendants, readElements, readProp } from "./jsx-tree"

/** One place that breaks a rule, with what is wrong and how to put it right. */
export interface Finding {
  file: string
  /** 1-based. */
  line: number
  /** 1-based. */
  column: number
  check: CheckId | "parse-error" | "ignore-without-reason"
  severity: Severity
  message: string
  fix: string
}

const all: Record<CheckId, Check> = {
  "no-raw-values": noRawValues,
  "no-raw-element": noRawElement,
  "icon-button-name": iconButtonName,
  "field-label": fieldLabel,
  "dialog-title": dialogTitle,
  "single-primary": singlePrimary,
  "confirm-destructive": confirmDestructive,
  "disabled-reason": disabledReason,
  "decision-changes": requiresPart({
    check: "decision-changes",
    parent: "DecisionCard",
    part: ["DecisionChanges", "DecisionContent"],
    only: (card) => {
      const kind = readProp(card, "kind")
      return kind === undefined || kind === "unknown" ? "unknown" : kind.text === "approve"
    },
  }),
  "impact-reversible": requiresPart({ check: "impact-reversible", parent: "ImpactPreview", part: "ImpactReversible" }),
  "origin-source": requiresPart({ check: "origin-source", parent: "FieldOrigin", part: "FieldOriginSource" }),
  "run-pause": runPause,
  "prompt-goal": requiresPart({
    check: "prompt-goal",
    parent: "PromptArea",
    part: "PromptGoal",
    only: (area) => [...descendants(area)].some((inner) => inner.sedef === "PromptWays"),
  }),
  "answer-sources": requiresPart({ check: "answer-sources", parent: "SourcedAnswer", part: "AnswerSources" }),
  "permission-use": requiresPart({
    check: "permission-use",
    parent: "Permission",
    part: ["PermissionLimit", "PermissionUse"],
  }),
  "handoff-note": requiresPart({ check: "handoff-note", parent: "Handoff", part: "HandoffNote" }),
  "notice-parts": noticeParts,
}

function lineCounter(code: string) {
  const starts = [0]
  for (let i = code.indexOf("\n"); i !== -1; i = code.indexOf("\n", i + 1)) starts.push(i + 1)
  return (offset: number) => {
    let line = starts.length
    while (line > 1 && starts[line - 1]! > offset) line--
    return { line, column: offset - starts[line - 1]! + 1 }
  }
}

/** Checks one JSX or TSX file and returns its findings in reading order. */
export function checkSource(code: string, file: string): Finding[] {
  const position = lineCounter(code)
  const { program, comments, errors } = parseSync(file, code, { lang: "tsx" })
  const error = errors.find((entry) => entry.severity === "Error")
  if (error) {
    return [
      {
        file,
        ...position(error.labels[0]?.start ?? 0),
        check: "parse-error",
        severity: "error",
        message: `The file could not be read: ${error.message}`,
        fix: "Fix the syntax error, then run the check again.",
      },
    ]
  }

  const context: CheckContext = { code, program, elements: readElements(program, readImports(program), code) }
  const comment = readIgnores(comments).map((ignore) => ({
    ...ignore,
    line: position(ignore.start).line,
    nextLine: position(ignore.end).line + 1,
  }))
  // Comments can be stacked, so each one covers the first line after the whole stack.
  const ends = new Map(comment.map(({ line, nextLine }) => [line, nextLine]))
  const ignores = comment.map((ignore) => {
    let nextLine = ignore.nextLine
    while (ends.has(nextLine)) nextLine = ends.get(nextLine)!
    return { ...ignore, nextLine }
  })
  const tags = context.elements.flatMap(({ node }) => (node.type === "JSXElement" ? [node.openingElement] : []))
  /** The line itself, and the line where the opening tag around the position starts. */
  const linesOf = (offset: number) => {
    const tag = tags.filter(({ start, end }) => start <= offset && offset < end).at(-1)
    return [position(offset).line, ...(tag ? [position(tag.start).line] : [])]
  }

  const findings: Finding[] = ignores
    .filter((ignore) => !ignore.reason)
    .map((ignore) => ({
      file,
      ...position(ignore.start),
      check: "ignore-without-reason",
      severity: "error",
      message: `sedef-ignore ${ignore.check} has no reason.`,
      fix: `Write why: sedef-ignore ${ignore.check}: <reason>`,
    }))
  for (const check of Object.values(all)) {
    for (const found of check(context)) {
      const { line, column } = position(found.start)
      const lines = linesOf(found.start)
      if (ignores.some((ignore) => ignore.reason && ignore.check === found.check && lines.includes(ignore.nextLine)))
        continue
      const { severity, message, fix } = checks[found.check]
      findings.push({
        file,
        line,
        column,
        check: found.check,
        severity: found.severity ?? severity,
        message: found.detail ? `${message} Found: ${found.detail}` : message,
        fix: found.fix ?? fix,
      })
    }
  }
  return findings.sort((a, b) => a.line - b.line || a.column - b.column)
}
