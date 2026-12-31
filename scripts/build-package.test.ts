import { loadCatalog, screens } from "@sedef/rules"
import { expect, test } from "vitest"
import { resolve } from "../packages/sedefui/src/add"
import { packageItems } from "./build-package"

test("the real package has everything that is free, and no line that is paid", async () => {
  const real = await packageItems()
  const names = (tier: string) => [
    ...loadCatalog()
      .filter((item) => item.tier === tier)
      .flatMap(({ name, tier }) => (tier === "pro" ? [name, `example-${name}`] : [name])),
    ...screens.filter((screen) => screen.tier === tier).map(({ name }) => `screen-${name}`),
  ]
  const own = real.items.map(({ name }) => name).filter((name) => !name.startsWith("theme-"))
  expect(own.sort()).toEqual(names("free").sort())
  expect([...real.paid].sort()).toEqual(names("pro").sort())
  for (const item of real.items) {
    // What is free never needs what is paid.
    const all = await resolve([item.name], real, async (name) => {
      throw new Error(`${item.name} needs ${name}, which is paid.`)
    })
    for (const file of item.files) {
      expect(file.content, file.name).not.toContain("@/registry/")
      // What a file imports comes with the item, or with one that it needs.
      const brought = all.flatMap(({ files }) =>
        files.map(({ place, name }) => `${place}/${name.replace(/\.tsx?$/, "")}`),
      )
      for (const [, from] of file.content.matchAll(/from "@sedef\/([^"]+)"/g))
        expect(brought, `${item.name}: ${from}`).toContain(from)
    }
  }
})
