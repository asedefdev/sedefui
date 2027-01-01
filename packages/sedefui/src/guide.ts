import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { runners } from "@sedef/rules/install"
import { findProject, type Project } from "./project"
import { self } from "./self"

const start = "<!-- sedefui:start -->"
const end = "<!-- sedefui:end -->"

/** What a coding agent has to know in a project with Sedef UI. It reads this in every session, so every line has to be worth it. */
export function guideText({ folders, manager }: Pick<Project, "folders" | "manager">): string {
  const command = self.isWhole ? `npx ${self.name}` : `${runners[manager]} ${self.name}@latest`
  return `${start}

## Sedef UI

The interface is built with Sedef UI. Its components are source code in \`${folders.ui}\`, and whole screens in \`${folders.screens}\`.

- Before you build or change a screen, look for what fits: \`${command} search "approve invoices"\`. It answers with five names at most. One that starts with \`screen-\` is a whole ready screen: take it when it is close, and put the real data in.
- Before you use one, read its rules and examples: \`${command} show dialog\`. For layout, wording and motion of whole screens: \`${command} show guidelines\`.
- Copy it in with \`${command} add dialog\`. Files that were changed here stay as they are.${
    self.isWhole
      ? ""
      : " What is marked pro needs a key. If this project has none, tell the person before you choose it."
  }
- After you change JSX, run \`${command} check\` with the path, and fix every error.
- If the tools of the sedef MCP server are there, use them instead of these commands.

${end}`
}

/** Puts the guide where it stood before, or after everything else. What people wrote stays as it is, byte for byte. */
export function withGuide(before: string, guide: string): string {
  const line = before.includes("\r\n") ? "\r\n" : "\n"
  const text = guide.replaceAll("\n", line)
  const [from, to] = [before.indexOf(start), before.indexOf(end)]
  if (from >= 0 && to > from) return before.slice(0, from) + text + before.slice(to + end.length)
  if (from >= 0 || to >= 0)
    throw new Error(
      `One of the two lines around the guide is missing: ${start} and ${end}. Put it back, or take both out.`,
    )
  const gap = before === "" ? "" : before.endsWith(line + line) ? "" : before.endsWith(line) ? line : line + line
  return `${before}${gap}${text}${line}`
}

/**
 * The files of a project that agents read at their start. AGENTS.md is for all of them. Where there is a CLAUDE.md, one
 * agent reads only that, so it gets the guide too, unless it brings AGENTS.md in or is the same file.
 */
export function guideFiles(root: string): string[] {
  const main = "AGENTS.md"
  const own = ["CLAUDE.md", ".claude/CLAUDE.md"].filter((file) => existsSync(join(root, file)))
  const isSame = (file: string) =>
    existsSync(join(root, main)) && realpathSync(join(root, file)) === realpathSync(join(root, main))
  const bringsIt = (file: string) => /(^|\s)@(\.{1,2}\/)*AGENTS\.md\b/m.test(readFileSync(join(root, file), "utf8"))
  const isCovered = own.some((file) => isSame(file) || bringsIt(file))
  return [main, ...(isCovered ? [] : own.slice(0, 1))]
}
/** Whether the guide is in this project already. */
export const hasGuide = (root: string) =>
  guideFiles(root).some(
    (file) => existsSync(join(root, file)) && readFileSync(join(root, file), "utf8").includes(start),
  )

/** A file as text. What is not UTF-8 would come back changed, so it is left alone. */
function readText(path: string): string {
  const bytes = readFileSync(path)
  const text = bytes.toString()
  if (!Buffer.from(text).equals(bytes))
    throw new Error(`${path} is not saved as UTF-8. Save it that way and run this again. Nothing was changed.`)
  return text
}

/** Writes the guide, or brings it up to date. Only somebody who was asked, or who ran the command, gets here. */
export function writeGuide(
  cwd: string,
  { dryRun, log = console.log }: { dryRun?: boolean; log?: (line: string) => void },
) {
  const project = findProject(cwd)
  const guide = guideText(project)
  const changes = guideFiles(project.root)
    .map((file) => {
      const path = join(project.root, file)
      const before = existsSync(path) ? readText(path) : ""
      return { file, path, before, after: withGuide(before, guide) }
    })
    .filter(({ before, after }) => before !== after)
  for (const { file, path, after } of changes) {
    log(`+ ${file}`)
    if (!dryRun) writeFileSync(path, after)
  }
  if (dryRun) log(`\n${guide}\n\nNothing was written, because of --dry-run.`)
  else if (changes.length === 0) log("The guide is already there and up to date.")
  else
    log(
      "Coding agents in this project now know how to find and use Sedef UI. Everything else in these files is as it was.",
    )
  return changes.map(({ file }) => file)
}
