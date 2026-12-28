import { existsSync } from "node:fs"
import { readFile, stat } from "node:fs/promises"
import { basename, dirname, join, relative, resolve, sep } from "node:path"
import { glob } from "tinyglobby"
import { checkSource, type Finding } from "./check-source"

/** What was found in all files together. */
export interface CheckReport {
  files: number
  errors: number
  warnings: number
  findings: Finding[]
}

const toPosix = (path: string) => path.split(sep).join("/")

interface Project {
  folder: string
  /** True for files that shadcn copied in. */
  isInstalled: (file: string) => boolean
}

const readJson = async (path: string) => {
  try {
    return JSON.parse(await readFile(path, "utf8")) as { name?: unknown; aliases?: { ui?: unknown } }
  } catch {
    return undefined
  }
}

/** Finds the project a folder belongs to, and where its components.json has components installed. */
async function findProject(from: string, cwd: string): Promise<Project> {
  let folder = from
  while (!existsSync(join(folder, "components.json")) && !existsSync(join(folder, "package.json"))) {
    if (dirname(folder) === folder) {
      folder = cwd
      break
    }
    folder = dirname(folder)
  }
  const [config, manifest] = await Promise.all([
    readJson(join(folder, "components.json")),
    readJson(join(folder, "package.json")),
  ])
  const alias = typeof config?.aliases?.ui === "string" ? config.aliases.ui : ""
  // "@/shared/ui" points into this project. "@workspace/ui/components" does only inside that package.
  const path =
    typeof manifest?.name === "string" && alias.startsWith(`${manifest.name}/`)
      ? alias.slice(manifest.name.length + 1)
      : alias.match(/^[@~#]\/(.+)/)?.[1]
  const targets = path ? [join(folder, path), join(folder, "src", path), join(folder, "app", path)] : []
  return {
    folder,
    isInstalled: (file) =>
      `/${toPosix(relative(folder, file))}`.includes("/components/ui/") ||
      // A folder that is not called ui can hold the user's own folders too. Components are copied directly into it.
      targets.some(
        (target) => dirname(file) === target || (basename(target) === "ui" && file.startsWith(target + sep)),
      ),
  }
}

/** Checks every .tsx and .jsx file under the paths. Installed component sources are left out. */
export async function checkPaths(paths: string[], cwd: string): Promise<CheckReport> {
  const files = new Set<string>()
  let seen = 0
  const projects = new Map<string, Promise<Project>>()
  const projectOf = (folder: string) => {
    const known = projects.get(folder) ?? findProject(folder, cwd)
    projects.set(folder, known)
    return known
  }
  for (const path of paths) {
    const absolute = resolve(cwd, path)
    const info = await stat(absolute).catch(() => {
      throw new Error(`Path not found: ${path}`)
    })
    const found = info.isDirectory()
      ? await glob("**/*.{tsx,jsx}", {
          cwd: absolute,
          absolute: true,
          dot: false,
          followSymbolicLinks: false,
          ignore: ["**/node_modules/**", "**/dist/**", "**/.next/**"],
        })
      : /\.[jt]sx$/.test(absolute)
        ? [absolute]
        : []
    seen += found.length
    for (const file of found.map((name) => resolve(name))) {
      if (!(await projectOf(dirname(file))).isInstalled(file)) files.add(file)
    }
  }

  if (seen === 0) throw new Error(`No .tsx or .jsx files in: ${paths.join(", ")}`)

  const sorted = [...files].sort()
  const findings = (
    await Promise.all(
      sorted.map(async (file) => checkSource(await readFile(file, "utf8"), toPosix(relative(cwd, file)))),
    )
  ).flat()
  const errors = findings.filter((finding) => finding.severity === "error").length
  return { files: sorted.length, errors, warnings: findings.length - errors, findings }
}
