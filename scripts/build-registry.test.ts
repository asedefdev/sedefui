import { globSync, readFileSync } from "node:fs"
import { basename } from "node:path"
import { fileURLToPath } from "node:url"
import { checkPaths } from "@sedef/check"
import { loadCatalog, type ScreenProp, screens } from "@sedef/rules"
import { expect, test } from "vitest"
import { tokens } from "../registry/sedef/theme.tokens"
import { createRegistry, hasSource, libFile, readRules, toJson } from "./build-registry"

const rules = await readRules()
const registry = createRegistry(rules)
/** The ones whose source is here. */
const here = rules.filter(hasSource)
const item = (name: string) => registry.items.find((entry) => entry.name === name)!

test("the catalog holds one entry per component file", () => {
  const files = globSync("registry/sedef/ui/*.tsx")
    .filter((file) => !file.endsWith(".test.tsx"))
    .map((file) => basename(file, ".tsx"))
  expect(here.map((entry) => entry.name).sort()).toEqual(["theme", ...files].sort())
})
test("only what is paid for may be without its source", () => {
  expect([...rules, ...screens].filter((entry) => entry.tier === "free" && !hasSource(entry))).toEqual([])
})
test("every item has meta.version, meta.tier, meta.changelog and meta.rules", () => {
  const items = registry.items.filter(({ type }) => type !== "registry:theme" && type !== "registry:block")
  expect(items).toHaveLength(here.length)
  const catalog = loadCatalog()
  for (const entry of items) {
    const rule = catalog.find((candidate) => candidate.name === entry.name)!
    expect(entry.meta).toEqual({ version: rule.version, tier: rule.tier, changelog: rule.changelog, rules: rule })
  }
})
test("theme is a registry:base item with light, dark and density tokens", () => {
  const theme = item("theme")
  expect(theme).toMatchObject({
    type: "registry:base",
    extends: "none",
    config: { iconLibrary: "lucide" },
    cssVars: {
      light: { ...tokens.light, ...tokens.category.light, radius: "calc(var(--control-height) / 2 * var(--corner))" },
      dark: { ...tokens.dark, ...tokens.category.dark },
    },
  })
  expect(theme.css?.['[data-density="compact"]']).toMatchObject({
    "--control-height": "1.75rem",
    "--control-padding": "0.5rem",
  })
  expect(theme.css?.['[data-density="comfortable"]']).toMatchObject({
    "--control-height": "2.75rem",
    "--row-height": "3.5rem",
  })
  expect(theme.css?.["@layer base"]).toMatchObject({
    body: expect.anything(),
    ":root, [data-density], [data-theme]": expect.anything(),
  })
  expect(theme.css?.[":root"]).toMatchObject({ "--spacing": "0.25rem", "--text-sm": "0.875rem", "--icon-size": "1rem" })
  expect(theme.css?.["@layer components"]).toHaveProperty([".agent-mark::before"])
  expect(theme.dependencies).toEqual(
    expect.arrayContaining(["@fontsource-variable/geist", "@fontsource-variable/geist-mono"]),
  )
})
test("dialog depends on @sedef/button and @sedef/theme", () => {
  expect(item("dialog").registryDependencies?.toSorted()).toEqual(["@sedef/button", "@sedef/theme"])
})
test("rules declare every package and Sedef item that the component and its lib files import", () => {
  for (const rule of here.filter((entry) => entry.kind === "component")) {
    const paths = [`ui/${rule.name}.tsx`, ...(rule.lib ?? []).map((name) => libFile(name))]
    const source = paths
      .map((path) => readFileSync(new URL(`../registry/sedef/${path}`, import.meta.url), "utf8"))
      .join("\n")
    const imports = [...source.matchAll(/from "([^"]+)"/g)].map((match) => match[1]!)
    const own = imports.filter((path) => path.startsWith("@/registry/sedef/ui/")).map((path) => path.split("/").at(-1)!)
    const packages = imports
      .filter((path) => !path.startsWith("@/") && !path.startsWith("./") && !["react", "react-dom"].includes(path))
      .map((path) =>
        path
          .split("/")
          .slice(0, path.startsWith("@") ? 2 : 1)
          .join("/"),
      )
    expect([...new Set(packages)].sort(), rule.name).toEqual(rule.dependencies.toSorted())
    expect(["theme", ...own].sort(), rule.name).toEqual(rule.registryDependencies.toSorted())
  }
})
// toast and hooks are functions, but users have to know them as well as the components.
test("rules list exactly the parts a component exports", () => {
  for (const rule of here.filter((entry) => entry.kind === "component")) {
    const source = readFileSync(new URL(`../registry/sedef/ui/${rule.name}.tsx`, import.meta.url), "utf8")
    const exported = source
      .match(/^export \{([^}]+)\}/m)![1]!
      .split(",")
      .map((name) => name.trim())
    expect(exported.filter((name) => /^([A-Z]|use[A-Z]|toast$)/.test(name)).sort(), rule.name).toEqual(
      rule.parts.map((part) => part.name).sort(),
    )
  }
})
test("an item ships its lib files, and the component imports no others", () => {
  const [button] = rules.filter((rule) => rule.name === "button")
  const shipped = createRegistry([{ ...button!, lib: ["motion"] }]).items[0]!.files
  expect(shipped).toEqual([
    { path: "registry/sedef/lib/motion.ts", type: "registry:lib" },
    { path: "registry/sedef/ui/button.tsx", type: "registry:ui" },
  ])
  // The theme brings the files that several components share.
  const shared = item("theme").files!.map((file) =>
    file.path
      .split("/")
      .at(-1)!
      .replace(/\.tsx?$/, ""),
  )
  for (const rule of here.filter((entry) => entry.kind === "component")) {
    const source = readFileSync(new URL(`../registry/sedef/ui/${rule.name}.tsx`, import.meta.url), "utf8")
    const used = new Set([...source.matchAll(/from "@\/registry\/sedef\/lib\/([^"]+)"/g)].map((match) => match[1]!))
    // A lib file brings the ones that it needs itself.
    for (const name of used)
      for (const match of readFileSync(new URL(`../registry/sedef/${libFile(name)}`, import.meta.url), "utf8").matchAll(
        /from "\.\/([^"]+)"/g,
      ))
        used.add(match[1]!)
    expect([...used].filter((name) => !shared.includes(name)).sort(), rule.name).toEqual((rule.lib ?? []).toSorted())
  }
})

const components = rules.filter((rule) => rule.kind === "component")
const opened = components.flatMap((rule) =>
  rule.screen && "parts" in rule.screen ? rule.screen.parts.map((part) => ({ rule, part })) : [],
)
const propsOf = (props: Record<string, ScreenProp>): [string, ScreenProp][] =>
  Object.entries(props).flatMap(
    ([name, prop]) => [[name, prop], ...(prop.type === "list" ? propsOf(prop.of) : [])] as [string, ScreenProp][],
  )

test("every component says how an agent may use it in a running app, or why not", () => {
  for (const { name, screen } of components) {
    expect(screen, name).toBeDefined()
    if ("unavailable" in screen!) expect(screen.unavailable, name).toMatch(/\.$/)
  }
})
test("an opened part belongs to its item, and says what each prop is for", () => {
  for (const { rule, part } of opened) {
    expect(rule.parts.map((entry) => entry.name)).toContain(part.name)
    for (const [name, prop] of propsOf(part.props)) expect(prop.description, `${part.name}.${name}`).toMatch(/\.$/)
  }
})
test("the children an opened part takes are opened too", () => {
  const names = opened.map(({ part }) => part.name)
  for (const { part } of opened)
    if (Array.isArray(part.children)) expect(names, part.name).toEqual(expect.arrayContaining(part.children))
})
test("no prop lets an agent write code or styles", () => {
  for (const { part } of opened) {
    for (const [name] of propsOf(part.props))
      expect(name, part.name).not.toMatch(/^(class(Name)?|style|render|ref|key|children|on[A-Z].*)$|html/i)
  }
})
test("the catalog lists items by group, foundation first", () => {
  const groups = rules.map((rule) => rule.group)
  expect([...new Set(groups)]).toEqual(
    [
      "Foundation",
      "Agent",
      "Data",
      "Numbers",
      "Process",
      "Trust",
      "Build",
      "Input",
      "Overlay",
      "Navigation",
      "Display",
    ].filter((group) => groups.includes(group as never)),
  )
  expect(rules.every((rule) => rule.group)).toBe(true)
})
test("committed catalog.json and registry.json are up to date", () => {
  const committed = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8")
  expect(committed("../packages/rules/data/catalog.json")).toBe(toJson(rules))
  expect(committed("../registry.json")).toBe(toJson(registry))
})
test("only lib/icons.tsx knows which icons the components use, and the theme brings the whole set without a package", () => {
  const files = globSync(["registry/sedef/ui/*.tsx", "registry/sedef/lib/*"]).filter(
    (file) => !file.endsWith(".test.tsx"),
  )
  expect(files.filter((file) => /"lucide-react"|\/lib\/more-icons"/.test(readFileSync(file, "utf8")))).toEqual([])
  for (const name of ["icon", "icons", "more-icons"])
    expect(item("theme").files).toContainEqual({ path: `registry/sedef/lib/${name}.tsx`, type: "registry:lib" })
  expect(item("theme").dependencies).not.toContain("lucide-react")
})
test("a sample theme needs the default one, and brings nothing but the CSS of its name", () => {
  const themes = registry.items.filter(({ type }) => type === "registry:theme")
  expect(themes.map(({ name }) => name)).toEqual([
    "theme-corporate",
    "theme-finance",
    "theme-atelier",
    "theme-glass",
    "theme-high-contrast",
  ])
  for (const { name, css, registryDependencies, files } of themes) {
    expect([registryDependencies, files]).toEqual([["@sedef/theme"], undefined])
    for (const selector of Object.keys(css!))
      expect(selector).toContain(`[data-theme="${name.slice("theme-".length)}"]`)
  }
})

const blocks = registry.items.filter(({ name }) => name.startsWith("screen-"))
test("every screen can be installed, with its data and with all that it uses", () => {
  expect(blocks.map(({ name }) => name)).toEqual(screens.filter(hasSource).map(({ name }) => `screen-${name}`))
  for (const [index, { name, files, registryDependencies }] of blocks.entries()) {
    const { file, component, pieces } = screens.filter(hasSource)[index]!
    expect(
      files!.find(({ target }) => target === `@components/screens/${file}.tsx`),
      name,
    ).toBeDefined()
    const sources = files!.map(({ path }) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8"))
    expect(
      sources.some((source) => source.includes(`export function ${component}(`)),
      name,
    ).toBe(true)
    // Nothing of the site itself.
    for (const source of sources)
      expect(source, name).not.toMatch(/from "(@\/(components|examples|brands)|\.\.|next)\b/)
    // The pieces that the site names are the ones that it uses.
    expect(registryDependencies, name).toEqual(expect.arrayContaining(pieces.map((piece) => `@sedef/${piece}`)))
  }
})
test("whatever lands beside the components passes our own checks", async () => {
  const paths = registry.items.flatMap(({ files }) => files ?? []).map(({ path }) => path)
  // Its papers are drawings of what other companies have printed, in their colors and not in ours.
  const { findings } = await checkPaths(
    [...new Set(paths)].filter(
      (path) => path.endsWith(".tsx") && !path.startsWith("registry/sedef/ui/") && !path.endsWith("/review-papers.tsx"),
    ),
    fileURLToPath(new URL("..", import.meta.url)),
  )
  expect(findings).toEqual([])
})

test("whatever is free works without anything that is paid for", () => {
  const paid = new Set(rules.filter(({ tier }) => tier === "pro").map(({ name }) => `@sedef/${name}`))
  expect(paid.size).toBeGreaterThan(0)
  for (const { name, meta, registryDependencies } of registry.items) {
    if (meta?.tier === "pro") continue
    expect(
      (registryDependencies ?? []).filter((one) => paid.has(one)),
      name,
    ).toEqual([])
  }
  // The examples in its rules show it by itself, too.
  for (const { name, examples } of rules.filter(({ tier }) => tier === "free"))
    for (const { code } of examples)
      expect(
        [...code.matchAll(/components\/ui\/([\w-]+)"/g)].filter((match) => paid.has(`@sedef/${match[1]}`)),
        name,
      ).toEqual([])
  // A screen is a finished page, so it is pro even when all its pieces are free. These are the exceptions.
  expect(blocks.filter(({ meta }) => meta?.tier === "free").map(({ name }) => name)).toEqual([
    "screen-sales",
    "screen-report",
    "screen-maintenance",
    "screen-sign-in",
    "screen-invite",
    "screen-setup",
    "screen-no-access",
  ])
})
