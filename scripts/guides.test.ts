import { existsSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { checks, loadCatalog, runners, screens } from "@sedef/rules"
import { expect, test } from "vitest"
import { packageItems } from "./build-package"

const root = fileURLToPath(new URL("..", import.meta.url))
const read = (file: string) => readFileSync(root + file, "utf8")
const guides = [
  "README.md",
  "CONTRIBUTING.md",
  "AGENTS.md",
  "SECURITY.md",
  "CODE_OF_CONDUCT.md",
  "CHANGELOG.md",
  "THIRD_PARTY_NOTICES.md",
]
const customers = ["README.md", "packages/sedefui/README.md"]
const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"]
/** Small numbers are written as words. */
const inWords = (count: number) => words[count] ?? `${count}`

test("the numbers in the guides are true", () => {
  const components = loadCatalog().filter(({ kind }) => kind === "component")
  const free = <T extends { tier: string }>(all: T[]) => all.filter(({ tier }) => tier === "free").length
  const readme = read("README.md")
  expect(readme).toContain(`There are ${components.length} components and ${inWords(screens.length)} whole screens.`)
  expect(readme).toContain(
    `${free(components)} of the components and ${inWords(free(screens))} of the screens are free`,
  )
  expect(read("CHANGELOG.md")).toContain(`${components.length} components, the theme`)
  expect(read("CHANGELOG.md")).toContain(`finds ${Object.keys(checks).length} kinds of mistakes`)
})

test("the notices name everything that comes from npm, with its license", async () => {
  const notices = read("THIRD_PARTY_NOTICES.md")
  const licenseOf = (folder: string, name: string) =>
    JSON.parse(read(`${folder}/node_modules/${name}/package.json`)).license
  const forItems = new Set((await packageItems()).items.flatMap(({ packages }) => Object.keys(packages)))
  const forCommand = Object.keys(JSON.parse(read("packages/sedefui/package.json")).dependencies)
  for (const [folder, names] of [
    ["registry", forItems],
    ["packages/sedefui", forCommand],
  ] as const)
    for (const name of names) {
      const license = licenseOf(folder, name)
      expect(["MIT", "Apache-2.0", "OFL-1.1", "ISC", "BSD-3-Clause"], name).toContain(license)
      expect(notices).toMatch(new RegExp(`\\| \`${name}\` +\\| ${license} `))
    }
})

test("every command and every link in the guides exists", () => {
  const { scripts } = JSON.parse(read("package.json")) as { scripts: Record<string, string> }
  const tools = new Set(["install", "add", "dlx", "exec", "tsx", "vitest", "--filter"])
  for (const guide of guides) {
    const text = read(guide)
    for (const [, name] of text.matchAll(/\bpnpm ([\w:-]+)/g))
      expect(scripts[name!] !== undefined || tools.has(name!), `${guide}: pnpm ${name}`).toBe(true)
    for (const [, link] of text.matchAll(/(?:\]\(|src(?:set)?=")(?!https?:)([^)#"]+)[)"]/g))
      expect(existsSync(root + link), `${guide}: ${link}`).toBe(true)
  }
})

test("what customers are told to add is there, whichever package manager they use", async () => {
  const { items, paid } = await packageItems()
  const free = items.map(({ name }) => name)
  for (const guide of customers) {
    const text = read(guide)
    for (const runner of Object.values(runners)) expect(text, guide).toContain(`${runner} sedefui@latest add `)
    expect(text, guide).not.toContain("localhost")
    // What is paid is named only where the guide says that it needs a key.
    for (const part of text.split(/^(?=## )/m))
      for (const [, added] of part.matchAll(/sedefui@latest add ([a-z][a-z -]*[a-z])/g))
        for (const name of added!.split(" ").filter((word) => !word.startsWith("--") && word !== ""))
          expect(part.startsWith("## Sedef UI Pro") ? paid : free, guide).toContain(name)
  }
})
