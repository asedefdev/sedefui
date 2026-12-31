import { existsSync, readFileSync } from "node:fs"
import { dirname, join, relative } from "node:path"
import { globSync } from "tinyglobby"

/** Whoever installs what comes from npm. */
export type PackageManager = "npm" | "pnpm" | "yarn" | "bun"
/** The folders that items are written into. */
export type Place = "ui" | "lib" | "screens" | "examples"
const places: Record<string, Place> = {
  "registry:ui": "ui",
  "registry:lib": "lib",
  "registry:component": "screens",
}
/** Where a file goes, by what the registry says of it. */
export const placeOf = ({ type, target }: { type: string; target?: string }): Place | undefined =>
  target?.startsWith("@components/examples/") ? "examples" : places[type]

/** What has to be known about a project before anything is copied into it. */
export interface Project {
  root: string
  /** The stylesheet that loads Tailwind, from the root. */
  css: string
  /** Where each kind of file goes, from the root. */
  folders: Record<Place, string>
  /** How other files import from these folders. Without one, imports are relative. */
  imports: Partial<Record<Place, string>>
  manager: PackageManager
  installed: Set<string>
}

const locks: [string, PackageManager][] = [
  ["pnpm-lock.yaml", "pnpm"],
  ["yarn.lock", "yarn"],
  ["bun.lock", "bun"],
  ["bun.lockb", "bun"],
  ["package-lock.json", "npm"],
]

/** The one whose lockfile is there, here or in a folder above. In a new project it is the one that started this command. */
function managerOf(root: string): PackageManager {
  for (let folder = root; ; folder = dirname(folder)) {
    const lock = locks.find(([file]) => existsSync(join(folder, file)))
    if (lock) return lock[1]
    if (folder === dirname(folder)) break
  }
  const agent = process.env.npm_config_user_agent ?? ""
  return (["pnpm", "yarn", "bun"] as const).find((name) => agent.startsWith(name)) ?? "npm"
}

/** JSON as people write it in tsconfig files, with comments and trailing commas. */
export const parseLoose = (text: string): unknown =>
  JSON.parse(
    text
      .replace(/("(?:\\.|[^"\\])*")|\/\/.*|\/\*[\s\S]*?\*\//g, (_, words?: string) => words ?? "")
      .replace(/("(?:\\.|[^"\\])*")|,(?=\s*[}\]])/g, (_, words?: string) => words ?? ""),
  )

/** The short names for folders, such as "@/" for "src/". */
function aliasesOf(root: string): { prefix: string; folder: string }[] {
  for (const file of ["tsconfig.json", "tsconfig.app.json", "jsconfig.json"]) {
    if (!existsSync(join(root, file))) continue
    const { compilerOptions } = parseLoose(readFileSync(join(root, file), "utf8")) as {
      compilerOptions?: { baseUrl?: string; paths?: Record<string, string[]> }
    }
    const aliases = Object.entries(compilerOptions?.paths ?? {}).flatMap(([name, [target]]) =>
      name.endsWith("/*") && target?.endsWith("/*")
        ? [{ prefix: name.slice(0, -1), folder: join(compilerOptions?.baseUrl ?? ".", target.slice(0, -1)) }]
        : [],
    )
    if (aliases.length > 0) return aliases
  }
  return []
}

const loadsTailwind = (path: string) => /@import\s+["']tailwindcss["']/.test(readFileSync(path, "utf8"))

/** Reads all of that from the files that every project has. */
export function findProject(root: string): Project {
  if (!existsSync(join(root, "package.json")))
    throw new Error(`There is no package.json in ${root}. Run this in the folder of your app, or pass it with --cwd.`)
  const { dependencies, devDependencies } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as Record<
    "dependencies" | "devDependencies",
    Record<string, string> | undefined
  >
  const settings = existsSync(join(root, "components.json"))
    ? (parseLoose(readFileSync(join(root, "components.json"), "utf8")) as {
        tailwind?: { css?: string }
        aliases?: { ui?: string; lib?: string; components?: string }
      })
    : {}

  const css = [
    settings.tailwind?.css,
    ...globSync(["*.css", "{src,app,styles}/**/*.css"], { cwd: root, ignore: ["**/node_modules/**"] }).sort(
      (a, b) => a.length - b.length,
    ),
  ].find((path) => path && existsSync(join(root, path)) && loadsTailwind(join(root, path)))
  if (!css)
    throw new Error(
      `Sedef UI needs Tailwind CSS 4, and no stylesheet here has @import "tailwindcss". See https://tailwindcss.com/docs/installation`,
    )

  const aliases = aliasesOf(root)
  const main = aliases.find(({ prefix }) => prefix === "@/") ?? aliases[0]
  const base = main?.folder ?? (existsSync(join(root, "src")) ? "src" : ".")
  const named: Record<Place, string | undefined> = {
    ui: settings.aliases?.ui ?? (settings.aliases?.components && `${settings.aliases.components}/ui`),
    lib: settings.aliases?.lib,
    screens: settings.aliases?.components && `${settings.aliases.components}/screens`,
    examples: settings.aliases?.components && `${settings.aliases.components}/examples`,
  }
  const usual: Record<Place, string> = {
    ui: "components/ui",
    lib: "lib",
    screens: "components/screens",
    examples: "components/examples",
  }
  const folders = {} as Project["folders"]
  const imports: Project["imports"] = {}
  for (const place of Object.keys(usual) as Place[]) {
    const name = named[place]
    const alias = name === undefined ? main : aliases.find(({ prefix }) => name.startsWith(prefix))
    if (name !== undefined && !alias)
      throw new Error(
        `components.json puts "${place}" in ${name}, which is not in this package. Run this in the package that holds it.`,
      )
    const rest = name === undefined || !alias ? usual[place] : name.slice(alias.prefix.length)
    folders[place] = join(alias?.folder ?? base, rest)
    if (alias) imports[place] = `${alias.prefix}${rest}`
  }
  return {
    root,
    css,
    folders,
    imports,
    manager: managerOf(root),
    installed: new Set(Object.keys({ ...dependencies, ...devDependencies })),
  }
}

/** How one file imports another, both named from the root. */
export function relativeImport(from: string, to: string): string {
  const path = relative(dirname(from), to).replaceAll("\\", "/")
  return path.startsWith(".") ? path : `./${path}`
}
