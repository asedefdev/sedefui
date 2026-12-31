import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { basename, dirname, join } from "node:path"
import { findKey } from "@sedef/rules/key"
import { bringPro } from "./paid"
import { findProject, type PackageManager, type Place, type Project, relativeImport } from "./project"
import { self } from "./self"

/** One thing to install, as scripts/build-package.ts writes it into items.json. */
export interface Item {
  name: string
  title: string
  /** What it needs from this package. */
  needs: string[]
  /** What it needs from npm, with the version it was tested with. */
  packages: Record<string, string>
  files: { place: Place; name: string; content: string }[]
  /** The theme and the ready themes are stylesheets. */
  css?: string
}
/** Everything in the package. */
export interface Items {
  items: Item[]
  /** Names that exist, but whose source is not in this package. It comes from sedefui.dev, for a key. */
  paid: string[]
}

/** How alike two names are, from 0 to 1, by the pairs of letters they share. */
function likeness(a: string, b: string): number {
  const pairs = (word: string) => new Set(Array.from({ length: word.length - 1 }, (_, at) => word.slice(at, at + 2)))
  const [one, two] = [pairs(a), pairs(b)]
  return (2 * [...one].filter((pair) => two.has(pair)).length) / (one.size + two.size || 1)
}

const newest = (name: string) => `Take the newest: npx sedefui@latest add ${name}`

/** The items with everything they need, the theme first. What is paid is brought from elsewhere, once every name is known. */
export async function resolve(
  names: string[],
  { items, paid }: Items,
  bring: (name: string) => Promise<Item>,
): Promise<Item[]> {
  const free = new Map(items.map((item) => [item.name, item]))
  const isKnown = (name: string) => free.has(name) || paid.includes(name)
  const asked = ["theme", ...names.map((name) => name.replace(/^@sedef\//, ""))]
  for (const name of asked) {
    if (isKnown(name)) continue
    const [closest] = [...free.keys(), ...paid].sort((a, b) => likeness(b, name) - likeness(a, name))
    throw new Error(`There is no ${name}. Did you mean ${closest}? "${self.name} list" shows everything.`)
  }

  const here = new Map<string, Item>()
  for (let next = new Set(asked); next.size > 0;) {
    const found = await Promise.all([...next].map((name) => free.get(name) ?? bring(name)))
    for (const item of found) here.set(item.name, item)
    next = new Set()
    for (const { name, needs } of found)
      for (const need of needs) {
        if (!isKnown(need))
          throw new Error(`${name} needs ${need}, which this version of sedefui does not have. ${newest(name)}`)
        if (!here.has(need)) next.add(need)
      }
  }

  const seen = new Set<string>()
  const ordered: Item[] = []
  const visit = (name: string) => {
    if (seen.has(name)) return
    seen.add(name)
    const item = here.get(name)!
    item.needs.forEach(visit)
    ordered.push(item)
  }
  asked.forEach(visit)
  return ordered
}

/** Imports as this project writes them. */
function adapt(content: string, path: string, project: Project): string {
  return content.replace(
    /(["'])@sedef\/(ui|lib|screens|examples)\/([^"']+)\1/g,
    (_, quote: string, place: Place, name: string) => {
      const alias = project.imports[place]
      const to = alias ? `${alias}/${name}` : relativeImport(path, join(project.folders[place], name))
      return `${quote}${to}${quote}`
    },
  )
}

const blocks = /^(:root|\.dark|@theme inline)\s*\{([^{}]*)\}/gm
/** Variables that a stylesheet sets for the whole page. They win over the same ones of an imported theme. */
export function themeOverrides(css: string, theme: string): string[] {
  const ours = new Set([...theme.matchAll(/^\s*(--[\w-]+)\s*:/gm)].map(([, name]) => name!))
  const theirs = [...css.matchAll(blocks)].flatMap(([, , body]) =>
    [...body!.matchAll(/(--[\w-]+)\s*:/g)].map(([, name]) => name!),
  )
  return [...new Set(theirs.filter((name) => ours.has(name)))]
}
const withoutOverrides = (css: string, names: string[]) =>
  css.replace(blocks, (block) =>
    block.replace(/^[ \t]*(--[\w-]+)\s*:[^;]*;[ \t]*\n?/gm, (line, name: string) => (names.includes(name) ? "" : line)),
  )

/** Adds an import after the last one, because a stylesheet allows them only at its start. */
function withImport(css: string, file: string): string {
  const line = `@import "./${file}";`
  if (css.includes(line)) return css
  const last = [...css.matchAll(/^@import\s[^;]+;/gm)].at(-1)!
  const end = last.index + last[0].length
  return `${css.slice(0, end)}\n${line}${css.slice(end)}`
}

/** Where to add, and how. */
export interface Options {
  cwd: string
  overwrite?: boolean
  dryRun?: boolean
  log?: (line: string) => void
  install?: (manager: PackageManager, packages: string[], root: string) => void
  bring?: (name: string) => Promise<Item>
}

const installWords = (manager: PackageManager) => (manager === "npm" ? "install" : "add")
function installPackages(manager: PackageManager, packages: string[], root: string) {
  const { status, error } = spawnSync(manager, [installWords(manager), ...packages], {
    cwd: root,
    stdio: "inherit",
    // On Windows a package manager is a script, which only a shell can start.
    shell: process.platform === "win32",
  })
  if (error || status !== 0)
    throw new Error(`${manager} could not install ${packages.join(" ")}. Nothing was written into your project.`)
}

/** Copies items into a project. What somebody has changed there stays as it is, unless overwrite is set. */
export async function add(
  names: string[],
  items: Items,
  {
    cwd,
    overwrite,
    dryRun,
    log = console.log,
    install = installPackages,
    bring = (name) => bringPro(name, findKey(cwd), Object.assign({}, ...items.items.map((item) => item.packages))),
  }: Options,
) {
  const project = findProject(cwd)
  const chosen = await resolve(names, items, bring)
  const written = new Map<string, string>()
  for (const item of chosen)
    for (const { place, name, content } of item.files) {
      const path = join(project.folders[place], name)
      written.set(path, adapt(content, path, project))
    }

  const styles = chosen.filter(({ css }) => css !== undefined)
  const before = readFileSync(join(project.root, project.css), "utf8")
  let main = before
  for (const { name, css } of styles) {
    const file = name === "theme" ? "sedef.css" : `sedef-${name}.css`
    written.set(join(dirname(project.css), file), css!)
    main = withImport(main, file)
  }
  const overrides = themeOverrides(main, chosen[0]!.css!)
  if (overwrite) main = withoutOverrides(main, overrides)

  const state = (path: string, content: string) => {
    const place = join(project.root, path)
    if (!existsSync(place)) return "new"
    if (readFileSync(place, "utf8") === content) return "same"
    return overwrite ? "replaced" : "kept"
  }
  const files = [...written].map(([path, content]) => ({ path, content, state: state(path, content) }))
  const packages = Object.entries(Object.assign({}, ...chosen.map((item) => item.packages)) as Record<string, string>)
    .filter(([name]) => !project.installed.has(name))
    .map(([name, version]) => `${name}@${version}`)

  // First, so that a project is never left with files whose packages are missing.
  if (packages.length > 0) {
    log(`${project.manager} ${installWords(project.manager)} ${packages.join(" ")}`)
    if (!dryRun) install(project.manager, packages, project.root)
  }
  const changes = files.filter((file) => file.state === "new" || file.state === "replaced")
  for (const { path, content } of changes) {
    log(`+ ${path}`)
    if (dryRun) continue
    mkdirSync(dirname(join(project.root, path)), { recursive: true })
    writeFileSync(join(project.root, path), content)
  }
  if (main !== before) {
    log(`+ ${project.css}`)
    if (!dryRun) writeFileSync(join(project.root, project.css), main)
  }

  // Whether somebody here has changed a file, or a newer version of ours has, cannot be seen from the file.
  const kept = files.filter((file) => file.state === "kept")
  if (kept.length > 0)
    log(
      `\n${kept.length === 1 ? "This file is different in your project, so it stays as it is" : "These files are different in your project, so they stay as they are"}. To take ours, add --overwrite:\n${kept.map(({ path }) => `  ${path}`).join("\n")}`,
    )
  if (overrides.length > 0 && !overwrite)
    log(
      `\n${basename(project.css)} sets ${overrides.length} colors and sizes of its own, such as ${overrides[0]}, and they win over the theme.\nTo take them out, run: ${self.name} add theme --overwrite`,
    )
  if (dryRun) log("\nNothing was written, because of --dry-run.")
  else if (changes.length === 0 && main === before) log("Everything is there already.")
  else
    log(`\nThe code is yours now. ${changes.length} ${changes.length === 1 ? "file is" : "files are"} in your project.`)
  return { project, files, packages, overrides }
}
