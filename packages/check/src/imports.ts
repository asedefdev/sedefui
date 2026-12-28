import { loadCatalog } from "@sedef/rules"
import type { Program } from "oxc-parser"

/** What each Sedef item exports. An import counts as Sedef when its path ends in the item name. */
const sedefItems = new Map(
  loadCatalog()
    .filter((item) => item.kind === "component")
    .map((item) => [item.name, item.parts.map((part) => part.name)]),
)
const allExports = [...sedefItems.values()].flat()
/** Whether Sedef exports something with this name. */
export const hasPart = (name: string) => allExports.includes(name)
/** Libraries whose own paths end the same way: @base-ui/react/button, or a whole package such as @heroui/button. */
const otherLibraries = /^(@base-ui|@radix-ui|@headlessui|@ark-ui)\/|^@[^/]+\/[^/]+$/

/** The Sedef exports a path can hold: one item's file, or a ui folder that re-exports them all. */
function exportsOf(path: string): string[] | undefined {
  if (!path.includes("/") || otherLibraries.test(path)) return undefined
  const name =
    path
      .replace(/\/index(\.[jt]sx?)?$/, "")
      .split("/")
      .at(-1)
      ?.replace(/\.[jt]sx?$/, "") ?? ""
  return name === "ui" ? allExports : sedefItems.get(name)
}

/** Maps a tag as written in the file ("B", "Ui.Button") to the Sedef component it refers to. */
export type SedefNames = (tag: string) => string | undefined

/** Which local names of a file stand for which parts of Sedef. */
export function readImports(program: Program): SedefNames {
  const named = new Map<string, string>()
  const namespaces = new Map<string, string[]>()
  for (const node of program.body) {
    if (node.type !== "ImportDeclaration") continue
    const exported = exportsOf(node.source.value)
    if (!exported) continue
    for (const specifier of node.specifiers) {
      if (specifier.type === "ImportNamespaceSpecifier") namespaces.set(specifier.local.name, exported)
      if (specifier.type !== "ImportSpecifier") continue
      const name = specifier.imported.type === "Literal" ? specifier.imported.value : specifier.imported.name
      if (exported.includes(name)) named.set(specifier.local.name, name)
    }
  }
  return (tag) => {
    const [namespace = "", member] = tag.split(".")
    if (member === undefined) return named.get(tag)
    return namespaces.get(namespace)?.includes(member) ? member : undefined
  }
}
