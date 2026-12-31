import { execFileSync } from "node:child_process"
import { existsSync, globSync, readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath, pathToFileURL } from "node:url"
import { type ItemGroup, type ItemRules, type Screen, screens } from "@sedef/rules"
import type { RegistryItem } from "shadcn/schema"
import { themeVariables } from "../registry/sedef/lib/define-theme"
import { sampleThemes, themeOf } from "../registry/sedef/themes"
import { type CssRules, fonts, radiusScale, themeRules, tokens } from "../registry/sedef/theme.tokens"

const root = fileURLToPath(new URL("..", import.meta.url))

const groups: ItemGroup[] = [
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
]

/** Reads every *.rules.ts file, by group and then by name. */
export async function readRules(): Promise<ItemRules[]> {
  const files = globSync("registry/sedef/**/*.rules.ts", { cwd: root })
  const modules = await Promise.all(
    files.map((file) => import(pathToFileURL(`${root}${file}`).href) as Promise<{ default: ItemRules }>),
  )
  return modules
    .map((module) => module.default)
    .sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group) || a.name.localeCompare(b.name))
}

/** The rules of every component are open, so that the docs and agents know them all. The source of a paid one is only in Sedef UI Pro. */
export const hasSource = (item: ItemRules | Screen) =>
  "file" in item
    ? existsSync(`${root}examples/${item.file}.tsx`)
    : item.kind === "theme" || existsSync(`${root}registry/sedef/ui/${item.name}.tsx`)

/** The path of a lib file inside registry/sedef. */
export const libFile = (name: string) =>
  existsSync(`${root}registry/sedef/lib/${name}.tsx`) ? `lib/${name}.tsx` : `lib/${name}.ts`

const asVariables = (values: Record<string, string>) =>
  Object.fromEntries(Object.entries(values).map(([name, value]) => [`--${name}`, value]))

const themeFields = {
  type: "registry:base",
  extends: "none",
  files: [
    { path: "registry/sedef/lib/define-theme.ts", type: "registry:lib" },
    { path: "registry/sedef/lib/follow.ts", type: "registry:lib" },
    { path: "registry/sedef/lib/glass.ts", type: "registry:lib" },
    { path: "registry/sedef/lib/icon.tsx", type: "registry:lib" },
    { path: "registry/sedef/lib/icons.tsx", type: "registry:lib" },
    { path: "registry/sedef/lib/more-icons.tsx", type: "registry:lib" },
    { path: "registry/sedef/lib/motion.ts", type: "registry:lib" },
    { path: "registry/sedef/lib/roll.ts", type: "registry:lib" },
  ],
  config: { style: "sedef", iconLibrary: "lucide", tailwind: { baseColor: "neutral" } },
  cssVars: {
    theme: {
      ...fonts,
      ...radiusScale,
      ...Object.fromEntries(Object.keys(tokens.shadows.light).map((name) => [`shadow-${name}`, `var(--${name})`])),
    },
    light: { ...tokens.light, ...tokens.category.light, radius: "calc(var(--control-height) / 2 * var(--corner))" },
    dark: { ...tokens.dark, ...tokens.category.dark },
  },
  css: {
    '@import "tw-animate-css"': {},
    '@import "@fontsource-variable/geist"': {},
    '@import "@fontsource-variable/geist-mono"': {},
    // Not in cssVars: shadcn would turn every variable there into a color.
    ":root": {
      "color-scheme": "light",
      ...asVariables(tokens.scale),
      ...asVariables(tokens.density.standard),
      ...asVariables(tokens.shadows.light),
      ...asVariables(tokens.nacre.light),
      ...asVariables(tokens.wash.light),
      ...asVariables(tokens.glass.light),
    },
    ".dark": {
      "color-scheme": "dark",
      ...asVariables(tokens.shadows.dark),
      ...asVariables(tokens.nacre.dark),
      ...asVariables(tokens.wash.dark),
      ...asVariables(tokens.glass.dark),
    },
    ...Object.fromEntries(
      Object.entries(tokens.density).map(([name, values]) => [`[data-density="${name}"]`, asVariables(values)]),
    ),
    ...Object.fromEntries(Object.entries(themeRules)),
    "@layer base": {
      ...(themeRules["@layer base"] as CssRules),
      "*": { "@apply border-border outline-ring/50": {} },
      body: { "@apply bg-background font-sans text-foreground": {} },
    },
  },
} satisfies Partial<RegistryItem>

/** A sample theme is CSS and nothing else. It applies where data-theme has its name. */
const themeItem = ({ name, title, summary }: (typeof sampleThemes)[number]): RegistryItem => ({
  name: `theme-${name}`,
  type: "registry:theme",
  title: `${title} theme`,
  description: summary,
  registryDependencies: ["@sedef/theme"],
  css: themeVariables(name, themeOf(name)),
})

const importsOf = (source: string) => [...source.matchAll(/from "([^"]+)"/g)].map((match) => match[1]!)

/** The files that come with the theme and with these components. */
const broughtBy = (items: string[], rules: ItemRules[]) =>
  new Set([
    ...themeFields.files.map(({ path }) => path),
    ...items
      .flatMap((item) => rules.find((rule) => rule.name === item)?.lib ?? [])
      .map((lib) => `registry/sedef/${libFile(lib)}`),
  ])

/** Something that is made of components, with its data: the files of it, and whatever these need. */
function madeItem(
  about: Pick<RegistryItem, "name" | "title" | "description" | "meta">,
  { folder, file, place }: { folder: string; file: string; place: "screens" | "examples" },
  rules: ItemRules[],
): RegistryItem {
  const paths = [`${file}.tsx`]
  const imports = new Set<string>()
  for (const path of paths)
    for (const from of importsOf(readFileSync(`${root}${folder}/${path}`, "utf8"))) {
      if (!from.startsWith("./")) imports.add(from)
      else {
        const next = ["ts", "tsx"]
          .map((ending) => `${from.slice(2)}.${ending}`)
          .find((one) => existsSync(`${root}${folder}/${one}`))!
        if (!paths.includes(next)) paths.push(next)
      }
    }
  const under = (place: string) =>
    [...imports].filter((from) => from.startsWith(place)).map((from) => from.slice(place.length))
  const pathOf = (lib: string) => `registry/sedef/${libFile(lib)}`
  // Whatever no item brings comes with the screen, and so does what that needs itself.
  const seen = new Set<string>()
  for (let next = under("@/registry/sedef/lib/"); next.length > 0; next = under("@/registry/sedef/lib/")) {
    const fresh = next.filter(
      (lib) => !seen.has(lib) && !broughtBy(under("@/registry/sedef/ui/"), rules).has(pathOf(lib)),
    )
    if (fresh.length === 0) break
    for (const lib of fresh) {
      seen.add(lib)
      for (const from of importsOf(readFileSync(root + pathOf(lib), "utf8")))
        imports.add(from.startsWith("./") ? `@/registry/sedef/lib/${from.slice(2)}` : from)
    }
  }
  const items = ["theme", ...under("@/registry/sedef/ui/").sort()]
  const brought = broughtBy(items, rules)
  const own = [...seen]
    .map(pathOf)
    .filter((path) => !brought.has(path))
    .sort()
  const { name, title, description, meta } = about
  return {
    name,
    type: "registry:block",
    title,
    description,
    dependencies: [...imports].filter((from) => !from.startsWith("@/") && from !== "react").sort(),
    registryDependencies: items.map((item) => `@sedef/${item}`),
    meta,
    files: [
      ...own.map((path) => ({ path, type: "registry:lib" as const })),
      ...paths.map((path) => ({
        path: `${folder}/${path}`,
        type: "registry:component" as const,
        target: `@components/${place}/${path}`,
      })),
    ],
  } as RegistryItem
}

/** A screen with its data. It is the same code that the site shows, so what is installed is what was seen. */
export const screenItem = ({ name, title, tier, summary, file }: Screen, rules: ItemRules[]) =>
  madeItem(
    { name: `screen-${name}`, title, description: summary, meta: { tier } },
    { folder: "examples", file, place: "screens" },
    rules,
  )

/** The examples of the paid components, each in one file. Like the components, they are only in Sedef UI Pro. */
const given = "examples/given"
const exampleItem = ({ name, title, tier }: ItemRules, rules: ItemRules[]) =>
  madeItem(
    {
      name: `example-${name}`,
      title: `${title}, an example`,
      description: `${title} at work, with sample data that you replace with your own.`,
      meta: { tier },
    },
    { folder: given, file: name, place: "examples" },
    rules,
  )

export function createRegistry(rules: ItemRules[]) {
  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "sedef",
    homepage: "https://sedefui.dev",
    items: [
      ...rules.filter(hasSource).map((rule): RegistryItem => ({
        name: rule.name,
        title: rule.title,
        description: rule.summary,
        dependencies: rule.dependencies,
        registryDependencies: rule.registryDependencies.map((name) => `@sedef/${name}`),
        ...(rule.kind === "theme"
          ? themeFields
          : {
              type: "registry:ui" as const,
              files: [
                ...(rule.lib ?? []).map((name) => ({
                  path: `registry/sedef/${libFile(name)}`,
                  type: "registry:lib" as const,
                })),
                { path: `registry/sedef/ui/${rule.name}.tsx`, type: "registry:ui" as const },
              ],
            }),
        meta: { version: rule.version, tier: rule.tier, changelog: rule.changelog, rules: rule },
      })),
      ...screens.filter(hasSource).map((screen) => screenItem(screen, rules)),
      ...rules
        .filter(({ name, tier }) => tier === "pro" && existsSync(`${root}${given}/${name}.tsx`))
        .map((rule) => exampleItem(rule, rules)),
      ...sampleThemes.map(themeItem),
    ],
  }
}

export const toJson = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rules = await readRules()
  writeFileSync(`${root}packages/rules/data/catalog.json`, toJson(rules))
  writeFileSync(`${root}registry.json`, toJson(createRegistry(rules)))
  execFileSync("pnpm", ["exec", "shadcn", "build", "registry.json", "--output", "examples/viewer/public/r"], {
    cwd: root,
    stdio: "inherit",
  })
}
