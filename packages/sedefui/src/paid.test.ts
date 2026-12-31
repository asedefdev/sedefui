import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { Item } from "./add"
import { bringPro } from "./paid"

const file = {
  name: "board",
  title: "Board",
  dependencies: ["cn", "new-one"],
  registryDependencies: ["@sedef/theme", "@sedef/rolling-number"],
  files: [
    {
      path: "registry/sedef/ui/board.tsx",
      type: "registry:ui",
      content: 'import { glass } from "@/registry/sedef/lib/glass"',
    },
    { path: "registry/sedef/lib/places.ts", type: "registry:lib", content: "export const places = 1" },
    { path: "examples/viewer/board-screen.tsx", type: "registry:component", content: "" },
    {
      path: "examples/given/board.tsx",
      type: "registry:component",
      target: "@components/examples/board.tsx",
      content: "",
    },
  ],
}
const versions = { cn: "0.5.2" }
const key = "sedef_live_txn01habc_secret"
let answer: () => Response | Promise<Response>
const ask = vi.fn<typeof fetch>(async () => answer())
beforeEach(() => {
  answer = () => Response.json(file)
  ask.mockClear()
  vi.stubGlobal("fetch", ask)
  vi.stubEnv("SEDEF_REGISTRY", undefined)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})
const bring = (name = "board", given: string | undefined = key) => bringPro(name, given, versions)
const reason = (name?: string, given?: string) =>
  bring(name, given).then(
    () => "nothing went wrong",
    (error: Error) => error.message,
  )

test("a Pro part comes from the site in the shape of the free ones", async () => {
  expect(await bring()).toEqual({
    name: "board",
    title: "Board",
    needs: ["theme", "rolling-number"],
    // One that no free part installs has no version here, so the package manager takes the newest.
    packages: { cn: "0.5.2", "new-one": "latest" },
    files: [
      { place: "ui", name: "board.tsx", content: 'import { glass } from "@sedef/lib/glass"' },
      { place: "lib", name: "places.ts", content: "export const places = 1" },
      { place: "screens", name: "board-screen.tsx", content: "" },
      { place: "examples", name: "board.tsx", content: "" },
    ],
  } satisfies Item)
})
test("the key goes to our site alone, in the header, and is not taken along to another address", async () => {
  await bring()
  const [address, init] = ask.mock.calls[0]!
  expect(address).toBe("https://sedefui.dev/r/board.json")
  expect(new Headers(init?.headers).get("authorization")).toBe(`Bearer ${key}`)
  expect(init?.redirect).toBe("error")
})
test("without a key nothing is sent, and it says where the key goes", async () => {
  const words = await bringPro("board", undefined, versions).catch((error: Error) => error.message)
  expect(words).toContain("board belongs to Sedef UI Pro")
  expect(words).toContain("SEDEF_KEY")
  expect(words).toContain(".env.local")
  expect(words).toContain("https://sedefui.dev/pricing")
  expect(ask).not.toHaveBeenCalled()
})
test("a line break in the key is told, not sent", async () => {
  expect(await reason("board", "sedef_live\n_x")).toContain("SEDEF_KEY")
  expect(ask).not.toHaveBeenCalled()
})
test.each([401, 403])("what the site says about a key that does not open is shown as it is (%i)", async (status) => {
  answer = () => Response.json({ error: "Key closed", message: "This key is closed." }, { status })
  expect(await reason()).toBe("This key is closed.")
})
test("a page of somebody on the way is not shown", async () => {
  answer = () => new Response("<html>Blocked</html>", { status: 403 })
  expect(await reason()).toBe(
    "sedefui.dev did not hand out board (403). Try again in a few minutes, or write to hi@sedef.dev.",
  )
})
test("a part that the site does not have", async () => {
  answer = () => Response.json({ error: "Not found", message: "There is no such part." }, { status: 404 })
  expect(await reason()).toBe("board cannot be downloaded at the moment. See https://sedefui.dev/pricing")
})
test("no connection", async () => {
  answer = () => Promise.reject(new TypeError("fetch failed"))
  expect(await reason()).toBe("sedefui.dev could not be reached, and Pro comes from there. Nothing was changed.")
})
test.each([
  ["no files", { name: "board" }],
  ["a kind of file from later", { ...file, files: [{ path: "a.ts", type: "registry:hook", content: "" }] }],
  ["another part", { ...file, name: "other" }],
])("%s: it asks for the newest version instead of writing half a part", async (_, body) => {
  answer = () => Response.json(body)
  expect(await reason()).toBe(
    "This version of sedefui cannot read board. Take the newest: npx sedefui@latest add board",
  )
})
test("no message ever holds the key", async () => {
  for (const one of [
    () => Response.json({}, { status: 500 }),
    () => Response.json({}, { status: 401 }),
    () => Promise.reject(new Error(`bad header ${key}`)),
    () => new Response("no json"),
  ]) {
    answer = one
    expect(await reason()).not.toContain(key)
  }
})
