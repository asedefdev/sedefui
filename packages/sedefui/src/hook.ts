import { existsSync, readFileSync } from "node:fs"
import { dirname, join, relative } from "node:path"
import { checkPaths, checkSource, type Finding } from "@sedef/check"
import { type CheckId, checks } from "@sedef/rules"
import { hasGuide } from "./guide"
import { findProject } from "./project"
import { command } from "./self"

/** What a coding agent tells its hooks after it has written a file. */
interface Written {
  cwd: string
  tool_input: { file_path: string }
  /** What was in the file before. null for a new one. */
  tool_response?: { originalFile?: string | null }
}

/** More than this is read more easily in one go, with the command. */
const most = 8

/** Whether the stylesheet of a project loads our theme, or holds it, as the shadcn command leaves it. */
function hasTheme(folder: string): boolean {
  try {
    return /["'][^"']*\bsedef\.css["']|^\s*--bed\s*:/m.test(readFileSync(join(folder, findProject(folder).css), "utf8"))
  } catch {
    // A project without Tailwind, or a package of a workspace that keeps its styles elsewhere.
    return false
  }
}

/** Looks at the package of a file and at the folders above it, up to the repository. Other projects must hear nothing from us. */
export function usesSedef(file: string): boolean {
  for (let folder = dirname(file); ; folder = dirname(folder)) {
    if (hasGuide(folder) || (existsSync(join(folder, "package.json")) && hasTheme(folder))) return true
    if (existsSync(join(folder, ".git")) || folder === dirname(folder)) return false
  }
}

/** What is wrong now and was not before. A line that was changed and is still wrong counts as new. */
export function newFindings(now: Finding[], after: string, old: Finding[], before: string): Finding[] {
  const keys = (source: string) => {
    const lines = source.split("\n")
    return ({ line, message }: Finding) => `${message}\n${lines[line - 1]?.trim()}`
  }
  const known = old.map(keys(before))
  const keyOf = keys(after)
  return now.filter((finding) => {
    const at = known.indexOf(keyOf(finding))
    if (at >= 0) known.splice(at, 1)
    return at < 0
  })
}

/**
 * A check that is usually an error and is only a warning here has seen something it cannot look into, such as a component
 * from another file. Told on every save, that would mostly be a false alarm, so only the whole check says it.
 */
const isSure = ({ check, severity }: Finding) => severity === "error" || checks[check as CheckId]?.severity !== "error"

/** One line for each, and how to put it right only the first time. */
function report(file: string, findings: Finding[]): string {
  const told = new Set<string>()
  const lines = findings.slice(0, most).map(({ line, severity, message, fix }) => {
    const isNew = !told.has(fix)
    told.add(fix)
    return `Line ${line}, ${severity}: ${message}${isNew ? ` ${fix}` : ""}`
  })
  const rest = findings.length - lines.length
  return [
    `The Sedef UI check found this in what was just written to ${file}:`,
    ...lines,
    ...(rest > 0 ? [`And ${rest} more. All of them: ${command} check "${file}"`] : []),
  ].join("\n")
}

/** What the agent should hear about the file it has just written. undefined when there is nothing to say. */
export async function checkWritten({ cwd, tool_input, tool_response }: Written): Promise<string | undefined> {
  const path = tool_input.file_path
  if (!/\.[jt]sx$/.test(path) || !existsSync(path) || !usesSedef(path)) return undefined
  // An agent changes its folder as it works. What it reads here has to name the file from the project.
  const root = process.env.CLAUDE_PROJECT_DIR ?? cwd
  const findings = (await checkPaths([path], root)).findings.filter(isSure)
  if (findings.length === 0) return undefined
  const before = tool_response?.originalFile ?? ""
  const added = newFindings(findings, readFileSync(path, "utf8"), checkSource(before, path), before)
  return added.length === 0 ? undefined : report(relative(root, path).replaceAll("\\", "/"), added)
}

/** `sedefui check --hook`: reads from stdin what was written, and answers the way hooks do. Silence means that all is well. */
export async function runHook(): Promise<number> {
  try {
    const text = await checkWritten(JSON.parse(readFileSync(0, "utf8")) as Written)
    if (text !== undefined)
      console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: text } }))
    return 0
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    // 2 would hand the message to the agent, as if its code were wrong.
    return 1
  }
}
