import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { add, type Item, type Items, type Options, resolve } from "./add"
import { starters } from "./starter"

const button = `import { cn } from "cn"\nimport { glass } from "@sedef/lib/glass"\nexport const Button = 1\n`
const items: Items = {
  items: [
    {
      name: "theme",
      title: "Theme",
      needs: [],
      packages: { "tw-animate-css": "1.5.0" },
      files: [{ place: "lib", name: "glass.ts", content: "export const glass = 1\n" }],
      css: "@theme inline {\n  --color-background: var(--background);\n  --color-foreground: var(--foreground);\n  --font-sans: Geist;\n  --font-mono: Geist Mono;\n}\n\n:root {\n  --background: white;\n  --foreground: ink;\n  --primary: ink;\n  --corner: 1;\n}\n",
    },
    {
      name: "button",
      title: "Button",
      needs: ["theme"],
      packages: { cn: "0.5.2" },
      files: [{ place: "ui", name: "button.tsx", content: button }],
    },
    {
      name: "dialog",
      title: "Dialog",
      needs: ["theme", "button"],
      packages: {},
      files: [{ place: "ui", name: "dialog.tsx", content: `import { Button } from "@sedef/ui/button"\n` }],
    },
    {
      name: "screen-sales",
      title: "Sales",
      needs: ["button"],
      packages: {},
      files: [
        {
          place: "screens",
          name: "sales-screen.tsx",
          content: `import { Button } from "@sedef/ui/button"\nimport { sales } from "./sales"\n`,
        },
      ],
    },
    {
      name: "example-dialog",
      title: "Dialog, an example",
      needs: ["dialog"],
      packages: {},
      files: [{ place: "examples", name: "dialog.tsx", content: `import { Dialog } from "@sedef/ui/dialog"\n` }],
    },
    {
      name: "theme-north",
      title: "North",
      needs: ["theme"],
      packages: {},
      files: [],
      css: '[data-theme="north"] {\n  --primary: blue;\n}\n',
    },
  ],
  paid: ["board", "queue"],
}
const pro: Record<string, Item> = {
  board: {
    name: "board",
    title: "Board",
    needs: ["theme", "button", "queue"],
    packages: { cn: "0.5.2" },
    files: [{ place: "ui", name: "board.tsx", content: `import { Queue } from "@sedef/ui/queue"\n` }],
  },
  queue: {
    name: "queue",
    title: "Queue",
    needs: ["theme"],
    packages: {},
    files: [{ place: "ui", name: "queue.tsx", content: "export const Queue = 1\n" }],
  },
}
const bring = vi.fn(async (name: string) => pro[name]!)

let root: string
let lines: string[]
let installed: [string, string[]][]
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "sedefui-add-"))
  lines = []
  installed = []
  bring.mockClear()
  vi.stubEnv("npm_config_user_agent", "npm/11.0.0")
  write("package.json", JSON.stringify({ dependencies: { react: "19.0.0" } }))
  write("src/index.css", '@import "tailwindcss";\n\n.mine {\n  color: red;\n}\n')
})
afterEach(() => {
  vi.unstubAllEnvs()
  rmSync(root, { recursive: true, force: true })
})
const write = (path: string, text: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), text)
}
const read = (path: string) => readFileSync(join(root, path), "utf8")
const run = (names: string[], options: Partial<Options> = {}) =>
  add(names, items, {
    cwd: root,
    log: (line) => lines.push(line),
    install: (manager, packages) => installed.push([manager, packages]),
    bring,
    ...options,
  })
const alias = (paths: string) =>
  write("tsconfig.json", `{\n  // The app\n  "compilerOptions": { "paths": { ${paths} }, },\n}\n`)

test("copies an item with all it needs, and installs only the packages that are missing", async () => {
  write("package.json", JSON.stringify({ devDependencies: { "tw-animate-css": "1.0.0" } }))
  alias('"@/*": ["./src/*"]')
  await run(["dialog"])
  expect(read("src/components/ui/dialog.tsx")).toBe('import { Button } from "@/components/ui/button"\n')
  expect(read("src/components/ui/button.tsx")).toContain('from "@/lib/glass"')
  expect(existsSync(join(root, "src/lib/glass.ts"))).toBe(true)
  expect(installed).toEqual([["npm", ["cn@0.5.2"]]])
})
test("imports are relative where the project has no alias", async () => {
  await run(["screen-sales"])
  expect(read("src/components/screens/sales-screen.tsx")).toBe(
    'import { Button } from "../ui/button"\nimport { sales } from "./sales"\n',
  )
  expect(read("src/components/ui/button.tsx")).toContain('from "../../lib/glass"')
})
test("an example lies beside its component, under the same name", async () => {
  alias('"@/*": ["./src/*"]')
  await run(["example-dialog"])
  expect(read("src/components/examples/dialog.tsx")).toBe('import { Dialog } from "@/components/ui/dialog"\n')
  expect(read("src/components/ui/dialog.tsx")).toContain("Button")
})
test("the theme is a stylesheet of its own, imported after Tailwind, once", async () => {
  await run(["theme-north"])
  await run(["button"])
  expect(read("src/index.css")).toBe(
    '@import "tailwindcss";\n@import "./sedef.css";\n@import "./sedef-theme-north.css";\n\n.mine {\n  color: red;\n}\n',
  )
  expect(read("src/sedef-theme-north.css")).toContain("blue")
})
test("a file that somebody changed stays, until they say otherwise", async () => {
  await run(["button"])
  write("src/components/ui/button.tsx", "mine")
  await run(["button"])
  expect(read("src/components/ui/button.tsx")).toBe("mine")
  expect(lines.join("\n")).toContain(
    "so it stays as it is:\n  src/components/ui/button.tsx\nTo take ours, run: npx sedefui@latest add button --overwrite",
  )
  await run(["button"], { overwrite: true })
  expect(read("src/components/ui/button.tsx")).toContain("Button = 1")
})
test("--overwrite replaces what was asked for, and nothing that it only needs", async () => {
  const css = '@import "tailwindcss";\n\n:root {\n  --primary: black;\n}\n'
  write("src/index.css", css)
  await run(["dialog"])
  for (const path of ["components/ui/dialog.tsx", "components/ui/button.tsx", "lib/glass.ts", "sedef.css"])
    write(`src/${path}`, "mine")
  lines = []
  await run(["@sedef/dialog"], { overwrite: true })
  expect(read("src/components/ui/dialog.tsx")).toContain("Button")
  for (const path of ["components/ui/button.tsx", "lib/glass.ts", "sedef.css"]) expect(read(`src/${path}`)).toBe("mine")
  expect(read("src/index.css")).toContain("--primary: black")
  const said = lines.join("\n")
  expect(said).toContain(
    "so they stay as they are:\n  src/lib/glass.ts\n  src/components/ui/button.tsx\n  src/sedef.css\n",
  )
  expect(said).toContain("To take ours, run: npx sedefui@latest add theme button --overwrite")
  expect(said).toContain("index.css sets one value of its own")
})
test("a file that two parts share belongs to the one that was asked for", async () => {
  const shared = { place: "lib" as const, name: "names.ts", content: "export const names = 1\n" }
  const two: Items = {
    paid: [],
    items: [
      items.items[0]!,
      { name: "who", title: "Who", needs: ["theme"], packages: {}, files: [shared] },
      { name: "team", title: "Team", needs: ["who"], packages: {}, files: [shared] },
    ],
  }
  const go = (overwrite: boolean) =>
    add(["team"], two, { cwd: root, overwrite, log: () => {}, install: () => {}, bring })
  await go(false)
  write("src/lib/names.ts", "mine")
  await go(true)
  expect(read("src/lib/names.ts")).toBe(shared.content)
})
test("a project whose own stylesheet holds the theme gets no second one, until it asks", async () => {
  // This is what the shadcn command leaves behind.
  const css = '@import "tailwindcss";\n\n:root {\n  --primary: black;\n  --bed: gray;\n}\n'
  write("src/index.css", css)
  await run(["button"])
  await run(["button"], { overwrite: true })
  expect(read("src/index.css")).toBe(css)
  expect(existsSync(join(root, "src/sedef.css"))).toBe(false)
  expect(read("src/lib/glass.ts")).toContain("glass")
  expect(lines.join("\n")).not.toContain("colors and sizes")
  write("src/lib/glass.ts", "mine")
  await run(["button"], { overwrite: true })
  expect(lines.join("\n")).toContain("that also takes your own colors and sizes out of index.css")
  await run(["theme"])
  expect(existsSync(join(root, "src/sedef.css"))).toBe(true)
  expect(read("src/index.css")).toContain("--bed: gray")
  // From now on the theme is the stylesheet beside it, and the bed is only a color of their own.
  write("src/sedef.css", "mine")
  lines = []
  await run(["button"])
  expect(lines.join("\n")).toContain("  src/sedef.css\n")
})
test("a second time changes nothing", async () => {
  await run(["button"])
  lines = []
  write("package.json", JSON.stringify({ dependencies: { cn: "0.5.2", "tw-animate-css": "1.5.0" } }))
  installed = []
  await run(["button"])
  expect(lines).toEqual(["Everything is there already."])
  expect(installed).toEqual([])
})
test("says which values of the page win over the theme, and takes out only those when asked", async () => {
  const css =
    '@import "tailwindcss";\n\n:root {\n    --primary: black;\n    --mine: 1;\n}\n\n.card {\n  --primary: green;\n}\n'
  write("src/index.css", css)
  await run(["theme"])
  expect(lines.join("\n")).toContain("index.css sets one value of its own, --primary, and it wins over the theme.")
  expect(read("src/index.css")).toContain("--primary: black")
  await run(["theme"], { overwrite: true })
  expect(read("src/index.css")).toBe(
    '@import "tailwindcss";\n@import "./sedef.css";\n\n:root {\n    --mine: 1;\n}\n\n.card {\n  --primary: green;\n}\n',
  )
})
test.each(starters)("clears the stylesheet of a new Next.js project, and says so", async (starter) => {
  write("src/index.css", starter)
  await run(["button"])
  expect(read("src/index.css")).toBe('@import "tailwindcss";\n@import "./sedef.css";\n')
  expect(lines.join("\n")).toContain("index.css was still as Next.js had made it")
  expect(lines.join("\n")).not.toContain("--overwrite")
})
test("clears it also where an older version has added its import, or Windows its line ends", async () => {
  write("src/index.css", starters[0]!.replace(";\n", ';\n@import "./sedef.css";\n').replaceAll("\n", "\r\n"))
  await run(["button"])
  expect(read("src/index.css")).toBe('@import "tailwindcss";\n@import "./sedef.css";\n')
})
test("leaves that stylesheet alone as soon as one value is somebody's own, until asked", async () => {
  const css = starters[0]!.replace("#ffffff", "#fffdf8").replace("body {", "body {\n  margin: 0;")
  write("src/index.css", css)
  await run(["button"])
  expect(read("src/index.css")).toBe(css.replace(";\n", ';\n@import "./sedef.css";\n'))
  expect(lines.join("\n")).toContain("win over the theme")
  await run(["theme"], { overwrite: true })
  expect(read("src/index.css")).toContain("margin: 0;")
  expect(read("src/index.css")).not.toMatch(/Arial|#fffdf8|#0a0a0a|:root|@media/)
})
test("--dry-run changes nothing", async () => {
  await run(["button"], { dryRun: true })
  expect(installed).toEqual([])
  expect(existsSync(join(root, "src/components"))).toBe(false)
  expect(read("src/index.css")).not.toContain("sedef")
  expect(lines).toContain("+ src/components/ui/button.tsx")
})
test("writes nothing when the packages cannot be installed", async () => {
  const install = () => {
    throw new Error("offline")
  }
  await expect(run(["button"], { install })).rejects.toThrow("offline")
  expect(existsSync(join(root, "src/components"))).toBe(false)
})

test.each([
  ["pnpm-lock.yaml", "pnpm"],
  ["yarn.lock", "yarn"],
  ["bun.lock", "bun"],
  ["package-lock.json", "npm"],
])("%s means %s", async (file, manager) => {
  write(file, "")
  // Whoever starts the command does not matter to a project that has chosen.
  vi.stubEnv("npm_config_user_agent", "other/1.0.0")
  await run(["button"])
  expect(installed[0]![0]).toBe(manager)
})
test("a new project gets the package manager that started the command", async () => {
  vi.stubEnv("npm_config_user_agent", "pnpm/11.0.0 npm/? node/v24.0.0")
  await run(["button"])
  expect(installed[0]![0]).toBe("pnpm")
})

test("follows the folders of a shadcn project", async () => {
  alias('"~/*": ["./app/*"]')
  write("app/app.css", '@import "tailwindcss";\n')
  write(
    "components.json",
    JSON.stringify({
      tailwind: { css: "app/app.css" },
      aliases: { ui: "~/shared/ui", lib: "~/shared", components: "~/parts" },
    }),
  )
  await run(["screen-sales"])
  expect(read("app/parts/screens/sales-screen.tsx")).toContain('"~/shared/ui/button"')
  expect(read("app/shared/ui/button.tsx")).toContain('"~/shared/glass"')
  expect(existsSync(join(root, "app/sedef.css"))).toBe(true)
})
test("says what is missing before it changes anything", async () => {
  write("components.json", JSON.stringify({ aliases: { ui: "@workspace/ui/components" } }))
  await expect(run(["button"])).rejects.toThrow("is not in this package. Run this in the package that holds it.")
  rmSync(join(root, "components.json"))
  write("src/index.css", "")
  await expect(run(["button"])).rejects.toThrow("Sedef UI needs Tailwind CSS 4")
  rmSync(join(root, "package.json"))
  await expect(run(["button"])).rejects.toThrow("There is no package.json")
})

test("a wrong name gets the closest right one, and nothing is asked of the site", async () => {
  await expect(resolve(["board", "buton"], items, bring)).rejects.toThrow("Did you mean button?")
  await expect(resolve(["bord"], items, bring)).rejects.toThrow("Did you mean board?")
  expect(bring).not.toHaveBeenCalled()
  expect((await resolve(["@sedef/button"], items, bring)).map(({ name }) => name)).toEqual(["theme", "button"])
  expect(bring).not.toHaveBeenCalled()
})
test("a Pro part comes with everything it needs, free and paid, each asked for once", async () => {
  alias('"@/*": ["./src/*"]')
  await run(["@sedef/board", "queue"])
  expect(bring.mock.calls.map(([name]) => name).sort()).toEqual(["board", "queue"])
  expect(read("src/components/ui/board.tsx")).toBe('import { Queue } from "@/components/ui/queue"\n')
  expect(read("src/components/ui/queue.tsx")).toContain("Queue = 1")
  expect(read("src/components/ui/button.tsx")).toContain('"@/lib/glass"')
})
test("a Pro part that cannot be had leaves the project as it was", async () => {
  const before = read("src/index.css")
  await expect(
    run(["button", "board"], { bring: () => Promise.reject(new Error("This key is closed.")) }),
  ).rejects.toThrow("This key is closed.")
  expect(installed).toEqual([])
  expect(existsSync(join(root, "src/components"))).toBe(false)
  expect(read("src/index.css")).toBe(before)
})
test("a project that nothing can be added to is told so before the site is asked", async () => {
  rmSync(join(root, "package.json"))
  await expect(run(["board"])).rejects.toThrow("There is no package.json")
  expect(bring).not.toHaveBeenCalled()
})
test("a Pro part from later may need what this version does not know", async () => {
  const later = async () => ({ ...pro.queue!, needs: ["theme", "hologram"] })
  await expect(resolve(["queue"], items, later)).rejects.toThrow(
    "queue needs hologram, which this version of sedefui does not have. Take the newest: npx sedefui@latest add queue",
  )
})
