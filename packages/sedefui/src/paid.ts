import { basename } from "node:path"
import type { Item } from "./add"
import { places } from "./project"

/** An item as the site gives it to shadcn. */
interface SiteItem {
  name: string
  title?: string
  dependencies?: string[]
  registryDependencies?: string[]
  files: { path: string; type: string; content: string }[]
}
const isItem = (value: unknown, name: string): value is SiteItem => {
  const { name: found, files } = (value ?? {}) as Partial<SiteItem>
  return (
    found === name &&
    Array.isArray(files) &&
    files.every(({ path, type, content }) => typeof path === "string" && type in places && typeof content === "string")
  )
}

/**
 * Brings the source of a Pro item from sedefui.dev. It is the only thing here that asks a server for something, and it does so only
 * with a key. `versions` are those that the free items were tested with. No message may hold the key: people paste them into chats.
 */
export async function bringPro(name: string, key: string | undefined, versions: Record<string, string>): Promise<Item> {
  if (!key)
    throw new Error(
      `${name} belongs to Sedef UI Pro, and this project has no key for it.\nPut the key into .env.local as SEDEF_KEY=..., or set it in the environment. About Pro: https://sedefui.dev/pricing`,
    )
  if (!/^[\w-]+$/.test(key))
    throw new Error("SEDEF_KEY holds more than a key. Copy it again, without spaces or quotes.")

  // Set only for trying this out. It is not read from a file, so no project can send a key elsewhere.
  const site = process.env.SEDEF_REGISTRY ?? "https://sedefui.dev/r"
  const response = await fetch(`${site}/${name}.json`, {
    headers: { Authorization: `Bearer ${key}` },
    redirect: "error",
    signal: AbortSignal.timeout(30_000),
  }).catch(() => {
    throw new Error("sedefui.dev could not be reached, and Pro comes from there. Nothing was changed.")
  })
  const body = (await response.json().catch(() => undefined)) as unknown
  if (response.status === 404)
    throw new Error(`${name} cannot be downloaded at the moment. See https://sedefui.dev/pricing`)
  if (!response.ok) {
    const { message } = (body ?? {}) as { message?: unknown }
    throw new Error(
      typeof message === "string"
        ? message
        : `sedefui.dev did not hand out ${name} (${response.status}). Try again in a few minutes, or write to hi@sedef.dev.`,
    )
  }
  if (!isItem(body, name))
    throw new Error(`This version of sedefui cannot read ${name}. Take the newest: npx sedefui@latest add ${name}`)
  return {
    name,
    title: body.title ?? name,
    needs: (body.registryDependencies ?? []).map((need) => need.replace("@sedef/", "")),
    packages: Object.fromEntries((body.dependencies ?? []).map((one) => [one, versions[one] ?? "latest"])),
    files: body.files.map(({ path, type, content }) => ({
      place: places[type]!,
      name: basename(path),
      content: ours(content),
    })),
  }
}

/** Imports between our own files, as every item in this package has them. */
export const ours = (content: string) => content.replaceAll("@/registry/sedef/", "@sedef/")
