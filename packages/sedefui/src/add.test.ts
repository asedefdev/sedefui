import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { add, type Items, type Options, resolve } from "./add"

const button = `import { cn } from "cn"\nimport { glass } from "@sedef/lib/glass"\nexport const Button = 1\n`
const items: Items = {
  items: [
    {
      name: "theme",
      title: "Theme",
      needs: [],
      packages: { "tw-animate-css": "1.5.0" },
      files: [{ place: "lib", name: "glass.ts", content: "export const glass = 1\n" }],
      css: ":root {\n  --primary: ink;\n  --corner: 1;\n}\n",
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
      name: "theme-north",
      title: "North",
      needs: ["theme"],
      packages: {},
      files: [],
      css: '[data-theme="north"] {\n  --primary: blue;\n}\n',
    },
  ],
  paid: ["board"],
}

let root: string
let lines: string[]
let installed: [string, string[]][]
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "sedefui-add-"))
  lines = []
  installed = []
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
    ...options,
  })
const alias = (paths: string) =>
  write("tsconfig.json", `{\n  // The app\n  "compilerOptions": { "paths": { ${paths} }, },\n}\n`)

test("copies an item with all it needs, and installs only the packages that are missing", () => {
  write("package.json", JSON.stringify({ devDependencies: { "tw-animate-css": "1.0.0" } }))
  alias('"@/*": ["./src/*"]')
  run(["dialog"])
  expect(read("src/components/ui/dialog.tsx")).toBe('import { Button } from "@/components/ui/button"\n')
  expect(read("src/components/ui/button.tsx")).toContain('from "@/lib/glass"')
  expect(existsSync(join(root, "src/lib/glass.ts"))).toBe(true)
  expect(installed).toEqual([["npm", ["cn@0.5.2"]]])
})
test("imports are relative where the project has no alias", () => {
  run(["screen-sales"])
  expect(read("src/components/screens/sales-screen.tsx")).toBe(
    'import { Button } from "../ui/button"\nimport { sales } from "./sales"\n',
  )
  expect(read("src/components/ui/button.tsx")).toContain('from "../../lib/glass"')
})
test("the theme is a stylesheet of its own, imported after Tailwind, once", () => {
  run(["theme-north"])
  run(["button"])
  expect(read("src/index.css")).toBe(
    '@import "tailwindcss";\n@import "./sedef.css";\n@import "./sedef-theme-north.css";\n\n.mine {\n  color: red;\n}\n',
  )
  expect(read("src/sedef-theme-north.css")).toContain("blue")
})
test("a file that somebody changed stays, until they say otherwise", () => {
  run(["button"])
  write("src/components/ui/button.tsx", "mine")
  run(["button"])
  expect(read("src/components/ui/button.tsx")).toBe("mine")
  expect(lines.join("\n")).toContain(
    "so it stays as it is. To take ours, add --overwrite:\n  src/components/ui/button.tsx",
  )
  run(["button"], { overwrite: true })
  expect(read("src/components/ui/button.tsx")).toContain("Button = 1")
})
test("a second time changes nothing", () => {
  run(["button"])
  lines = []
  write("package.json", JSON.stringify({ dependencies: { cn: "0.5.2", "tw-animate-css": "1.5.0" } }))
  installed = []
  run(["button"])
  expect(lines).toEqual(["Everything is there already."])
  expect(installed).toEqual([])
})
test("says which values of the page win over the theme, and takes out only those when asked", () => {
  const css =
    '@import "tailwindcss";\n\n:root {\n    --primary: black;\n    --mine: 1;\n}\n\n.card {\n  --primary: green;\n}\n'
  write("src/index.css", css)
  run(["theme"])
  expect(lines.join("\n")).toContain("index.css sets 1 colors and sizes of its own, such as --primary")
  expect(read("src/index.css")).toContain("--primary: black")
  run(["theme"], { overwrite: true })
  expect(read("src/index.css")).toBe(
    '@import "tailwindcss";\n@import "./sedef.css";\n\n:root {\n    --mine: 1;\n}\n\n.card {\n  --primary: green;\n}\n',
  )
})
test("--dry-run changes nothing", () => {
  run(["button"], { dryRun: true })
  expect(installed).toEqual([])
  expect(existsSync(join(root, "src/components"))).toBe(false)
  expect(read("src/index.css")).not.toContain("sedef")
  expect(lines).toContain("+ src/components/ui/button.tsx")
})
test("writes nothing when the packages cannot be installed", () => {
  const install = () => {
    throw new Error("offline")
  }
  expect(() => run(["button"], { install })).toThrow("offline")
  expect(existsSync(join(root, "src/components"))).toBe(false)
})

test.each([
  ["pnpm-lock.yaml", "pnpm"],
  ["yarn.lock", "yarn"],
  ["bun.lock", "bun"],
  ["package-lock.json", "npm"],
])("%s means %s", (file, manager) => {
  write(file, "")
  // Whoever starts the command does not matter to a project that has chosen.
  vi.stubEnv("npm_config_user_agent", "other/1.0.0")
  run(["button"])
  expect(installed[0]![0]).toBe(manager)
})
test("a new project gets the package manager that started the command", () => {
  vi.stubEnv("npm_config_user_agent", "pnpm/11.0.0 npm/? node/v24.0.0")
  run(["button"])
  expect(installed[0]![0]).toBe("pnpm")
})

test("follows the folders of a shadcn project", () => {
  alias('"~/*": ["./app/*"]')
  write("app/app.css", '@import "tailwindcss";\n')
  write(
    "components.json",
    JSON.stringify({
      tailwind: { css: "app/app.css" },
      aliases: { ui: "~/shared/ui", lib: "~/shared", components: "~/parts" },
    }),
  )
  run(["screen-sales"])
  expect(read("app/parts/screens/sales-screen.tsx")).toContain('"~/shared/ui/button"')
  expect(read("app/shared/ui/button.tsx")).toContain('"~/shared/glass"')
  expect(existsSync(join(root, "app/sedef.css"))).toBe(true)
})
test("says what is missing before it changes anything", () => {
  write("components.json", JSON.stringify({ aliases: { ui: "@workspace/ui/components" } }))
  expect(() => run(["button"])).toThrow("is not in this package. Run this in the package that holds it.")
  rmSync(join(root, "components.json"))
  write("src/index.css", "")
  expect(() => run(["button"])).toThrow("Sedef UI needs Tailwind CSS 4")
  rmSync(join(root, "package.json"))
  expect(() => run(["button"])).toThrow("There is no package.json")
})

test("a paid item is named as one, and a wrong name gets the closest right one", () => {
  expect(() => resolve(["board"], items)).toThrow("board belongs to Sedef UI Pro")
  expect(() => resolve(["buton"], items)).toThrow("Did you mean button?")
  expect(resolve(["@sedef/button"], items).map(({ name }) => name)).toEqual(["theme", "button"])
})
