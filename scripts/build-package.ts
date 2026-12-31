import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs"
import { basename } from "node:path"
import { fileURLToPath } from "node:url"
import { screens } from "@sedef/rules"
import type { Item, Items } from "../packages/sedefui/src/add"
import { ours } from "../packages/sedefui/src/paid"
import { placeOf } from "../packages/sedefui/src/project"
import { type CssRules, tokens } from "../registry/sedef/theme.tokens"
import { createRegistry, readRules } from "./build-registry"
import { customerCss, nested } from "./theme-css"

const root = fileURLToPath(new URL("..", import.meta.url))
const folder = `${root}packages/sedefui/`

/** The versions that everything here was tested with. */
const versions = (() => {
  const { dependencies, devDependencies } = JSON.parse(readFileSync(`${root}registry/package.json`, "utf8"))
  return { ...dependencies, ...devDependencies } as Record<string, string>
})()
const versionOf = (name: string) => {
  if (!versions[name]) throw new Error(`registry/package.json has no version of ${name}, which an item installs.`)
  return versions[name]
}

/**
 * What the npm package brings: every free item with its source. A paid one is only named, also where its source is at hand, unless
 * `isWhole` asks for it.
 */
export async function packageItems(isWhole = false): Promise<Items> {
  const rules = await readRules()
  const all = createRegistry(rules).items
  const comes = (item: (typeof all)[number]) => isWhole || (item.meta?.tier ?? "free") === "free"
  const items = all.filter(comes).map((item): Item => {
    const files = (item.files ?? []).map((file) => ({
      place: placeOf(file)!,
      name: basename(file.path),
      content: ours(readFileSync(root + file.path, "utf8")),
    }))
    const isTheme = item.type === "registry:base"
    return {
      name: item.name,
      title: item.title ?? item.name,
      needs: (item.registryDependencies ?? []).map((name) => name.replace("@sedef/", "")),
      packages: Object.fromEntries((item.dependencies ?? []).map((name) => [name, versionOf(name)])),
      files,
      ...(isTheme && { css: customerCss(tokens) }),
      ...(item.type === "registry:theme" && { css: nested(item.css as CssRules) }),
    }
  })
  const pro = rules.filter(({ tier }) => tier === "pro").map(({ name }) => name)
  const paid = [
    ...pro,
    ...pro.map((name) => `example-${name}`),
    ...screens.filter(({ tier }) => tier === "pro").map(({ name }) => `screen-${name}`),
  ]
  return { items, paid: isWhole ? [] : paid }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(`${folder}items.json`, JSON.stringify(await packageItems()))
  for (const file of ["LICENSE", "THIRD_PARTY_NOTICES.md"])
    if (existsSync(root + file)) copyFileSync(root + file, folder + file)
}
