import { execFile } from "node:child_process"
import { existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { tmpdir } from "node:os"
import { extname, join, normalize } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { promisify } from "node:util"
import { checkPaths } from "@sedef/check"
import { loadCatalog, screens } from "@sedef/rules"
import { chromium, type Page } from "playwright"
import { tokens } from "../registry/sedef/theme.tokens"
import { sampleThemes, themeOf } from "../registry/sedef/themes"
import { hasSource } from "./build-registry"

/**
 * Installs every item into a new project, as a customer would, then builds and opens it.
 *
 * `package` installs from the npm package, packed as it would be published. `registry` lets shadcn install from the registry. What is
 * paid comes from the registry both ways, for a key that stands where a customer puts it.
 */
const way = process.argv[2] ?? "package"
if (way !== "package" && way !== "registry") throw new Error(`There is no way ${way}. Use package or registry.`)
const root = fileURLToPath(new URL("..", import.meta.url))
const shadcn = join(root, "node_modules/.bin/shadcn")
const folder = mkdtempSync(join(tmpdir(), "sedef-install-"))
const app = join(folder, "app")

/** Opens what is paid, here and nowhere else. */
const key = "sedef_test_install"

// Without pnpm's variables, shadcn sets the project up with npm like it does in a plain terminal.
const env = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => !/^(npm_|sedef_)/i.test(name)),
) as NodeJS.ProcessEnv
const run = async (command: string, args: string[], cwd = app) => {
  const child = promisify(execFile)(command, args, { cwd, env, timeout: 180_000 })
  child.child.stdin?.end()
  return child.catch((error: { stdout?: string; stderr?: string }) => {
    throw new Error(`${command} ${args.join(" ")} failed\n${error.stdout ?? ""}\n${error.stderr ?? ""}`)
  })
}
const expectEqual = (label: string, actual: unknown, expected: unknown) => {
  if (actual !== expected) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`)
}

const types: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".woff2": "font/woff2",
}
// shadcn keeps its connections while it installs packages, and would find them closed after five seconds.
const server = createServer({ keepAliveTimeout: 120_000 }, (request, response) => {
  const path = normalize(new URL(request.url ?? "/", "http://localhost").pathname)
  const file = path.startsWith("/r/")
    ? join(root, "examples/viewer/public", path)
    : join(app, "dist", path === "/" ? "index.html" : path)
  if (!existsSync(file)) return void response.writeHead(404).end()
  if (path.startsWith("/r/") && isPaid(path) && request.headers.authorization !== `Bearer ${key}`)
    return void response.writeHead(401).end(JSON.stringify({ error: "Key missing", message: "This needs a key." }))
  response
    .writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" })
    .end(readFileSync(file))
})

const items = loadCatalog().filter(hasSource)
const whole = screens.filter(hasSource)
const isPaid = (path: string) =>
  [...items, ...whole.map((one) => ({ ...one, name: `screen-${one.name}` }))].some(
    ({ name, tier }) => tier === "pro" && path === `/r/${name}.json`,
  )
/** What a paid component adds to the test, where its source is. */
export interface Paid {
  imports: string
  code: string
  element: string
  check: (page: Page) => Promise<void>
}
const none: Paid = { imports: "", code: "", element: "", check: async () => {} }
const paidFile = join(root, "scripts/test-install.pro.ts")
const paid = existsSync(paidFile) ? ((await import(pathToFileURL(paidFile).href)) as { paid: Paid }).paid : none

const appSource = `import { useState } from "react"
import { readTableView, type TableSelection, type TableView } from "@/lib/table-view"
import { enUS } from "react-day-picker/locale"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Blocked, BlockedReason } from "@/components/ui/blocked"
import { Button } from "@/components/ui/button"
import { DataTable, DataTableColumns, type DataTableLabels, DataTableSelectionBar } from "@/components/ui/data-table"
import { DatePicker } from "@/components/ui/date-picker"
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { documentOf, Editor, htmlOf, type EditorLabels } from "@/components/ui/editor"
import { Field, FieldLabel } from "@/components/ui/field"
import { FieldOrigin, FieldOriginActions, FieldOriginSource } from "@/components/ui/field-origin"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Toaster, toast } from "@/components/ui/toast"
${paid.imports}
${whole.map(({ component, file }) => `import { ${component} } from "@/components/screens/${file}"`).join("\n")}

const screens: Record<string, () => React.JSX.Element> = { ${whole.map(({ name, component }) => `"${name}": () => <div className="h-dvh"><${component} language="en" /></div>`).join(", ")} }

const roles = [{ value: "editor", label: "Editor" }, { value: "viewer", label: "Viewer" }]

function Member({ onRemove }: { onRemove: () => Promise<void> }) {
  const [asking, setAsking] = useState(false)
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" />}>Actions for Ada</DropdownMenuTrigger>
        <DropdownMenuContent><DropdownMenuItem variant="destructive" onClick={() => setAsking(true)}>Remove</DropdownMenuItem></DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Remove Ada?</AlertDialogTitle><AlertDialogDescription>She loses access at once.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Keep Ada</AlertDialogCancel><AlertDialogAction onClick={onRemove}>Remove member</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

const cities = [{ id: "1", name: "Ordu" }, { id: "2", name: "Adana" }]
const cityColumns = [{ id: "name", header: "City", cell: (city: { name: string }) => city.name, sortBy: (city: { name: string }) => city.name }]
const labels: DataTableLabels = {
  columns: "Columns", move: (column) => "Move " + column, moveHelp: "Enter picks it up, arrow keys move it", moved: (column, position) => column + " " + position, select: "Select", selectPage: "Select page",
  selected: (count) => count + " selected", selectAll: (count) => "Select all " + count, clear: "Clear", pageSize: "Rows", range: (from, to, total) => from + "-" + to + " of " + total, pages: "Pages",
  previous: "Previous", next: "Next", loading: "Loading", error: "Failed", retry: "Retry",
}

function Cities() {
  const [view, setView] = useState<TableView>(() => readTableView(null, ["name"]))
  const [page, setPage] = useState(1)
  const [selection, setSelection] = useState<TableSelection>({ kind: "records", ids: [] })
  return (
    <DataTable aria-label="Cities" columns={cityColumns} records={cities} recordId={(city) => city.id} view={view} onViewChange={setView} page={page} onPageChange={setPage} selection={selection} onSelectionChange={setSelection} empty="None" noMatch="None" labels={labels} locale="en">
      <DataTableColumns />
      <DataTableSelectionBar />
    </DataTable>
  )
}

const editorLabels: EditorLabels = {
  bold: "Bold", italic: "Italic", heading: "Heading", list: "List", tools: "Selected words", people: "People", move: "Move", written: "Written by agents",
  wrote: (author) => author.name + " wrote this", open: (count) => count + " suggestions", accepted: "Taken", refused: "Refused", undo: "Undo", looking: "Looking", failed: "Failed",
  suggestions: { title: (count) => count + " suggestions", accept: "Yes, take it", refuse: "Refuse", previous: "Previous", next: "Next", position: (at, count) => at + " of " + count, change: (old, next) => old + " becomes " + next },
}
const writers = [{ id: "ada", name: "Ada", short: "A" }, { id: "bot", name: "Writer", short: "W", isAgent: true }]
const ideas = [{ id: "days", old: "Send it back within 30 days.", new: "Send it back within 14 days.", why: "The terms say 14.", by: "bot" }]

${paid.code}

function Term() {
  const [state, setState] = useState<"suggested" | "accepted">("suggested")
  return (
    <Field>
      <FieldLabel>Term</FieldLabel>
      <FieldOrigin state={state} stateLabel={state === "suggested" ? "Suggested" : "Accepted"}>
        <Input defaultValue="45 days" />
        <FieldOriginSource>Contract, clause 4</FieldOriginSource>
        <FieldOriginActions acceptLabel="Accept" revertLabel="Revert" onAccept={() => setState("accepted")} onRevert={() => {}} />
      </FieldOrigin>
    </Field>
  )
}

export function App() {
  const Screen = screens[location.hash.slice(1)]
  return Screen ? <Screen /> : <Parts />
}

function Parts() {
  const [removed, setRemoved] = useState(false)
  async function remove() {
    await new Promise((resolve) => setTimeout(resolve, 50))
    setRemoved(true)
    toast.add({ title: "Ada was removed", action: { label: "Undo", onClick: () => setRemoved(false) } })
  }
  return (
    <main>
      {!removed && <Member onRemove={remove} />}
      <Field><FieldLabel>Role</FieldLabel><Select items={roles} defaultValue="editor"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{roles.map((role) => <SelectItem key={role.value} value={role.value}>{role.label}</SelectItem>)}</SelectContent></Select></Field>
      <Field><FieldLabel>Start</FieldLabel><DatePicker locale={enUS} placeholder="Pick a day" defaultValue="2026-12-25" /></Field>
      <Cities />
      <Term />
      <div className="h-96"><Editor label="Returns" defaultValue={{ html: htmlOf(documentOf("# Returns\\n\\nSend it back within 30 days.")) }} people={writers} me="ada" suggestions={ideas} labels={editorLabels} /></div>
      ${paid.element}
      <Blocked when render={<Button variant="outline">Publish</Button>}><BlockedReason>Legal has to approve this first.</BlockedReason></Blocked>
      <Toaster label="Notifications" closeLabel="Close" />
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Invite</DialogTrigger>
        <DialogContent closeLabel="Close">
          <DialogHeader><DialogTitle>Invite a member</DialogTitle></DialogHeader>
          <DialogBody><Field><FieldLabel>Email</FieldLabel><Input type="email" /></Field></DialogBody>
          <DialogFooter><Button>Send invite</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}

export default App
`

async function fromRegistry(address: string, names: string[]) {
  const config = join(app, "components.json")
  const settings = JSON.parse(readFileSync(config, "utf8"))
  const registries = {
    "@sedef": { url: `${address}/r/{name}.json`, headers: { Authorization: "Bearer ${SEDEF_KEY}" } },
  }
  writeFileSync(config, JSON.stringify({ ...settings, registries }, null, 2))
  // shadcn asks for all that it is given at once, and macOS turns away whoever comes when 128 wait to be let in.
  const atOnce = 60
  for (let from = 0; from < names.length; from += atOnce) {
    const some = names.slice(from, from + atOnce).map((name) => `@sedef/${name}`)
    await run(shadcn, ["add", ...some, "--yes", "--overwrite"])
  }
}

/** The package as npm would get it. */
async function pack() {
  const from = join(root, "packages/sedefui")
  await run("pnpm", ["build"], from)
  const { stdout } = await run("npm", ["pack", "--ignore-scripts", "--json", "--pack-destination", folder], from)
  const [{ filename }] = Object.values(JSON.parse(stdout)) as [{ filename: string }]
  return join(folder, filename)
}

/** Projects that shadcn has never seen: Vite and Tailwind, without a short name for src. One for each package manager. */
const managers = {
  npm: { lock: "package-lock.json", run: (file: string) => ["npx", "--yes", `--package=${file}`, "sedefui"] },
  pnpm: { lock: "pnpm-lock.yaml", run: (file: string) => ["pnpm", `--package=${file}`, "dlx", "sedefui"] },
}
async function plainProjects(packed: string) {
  const [screen, style] = ["./components/screens/sales-screen", "./index.css"]
  const versions = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).devDependencies
  const { dependencies, devDependencies } = JSON.parse(readFileSync(join(root, "registry/package.json"), "utf8"))
  const pick = (from: Record<string, string>, ...names: string[]) =>
    Object.fromEntries(names.map((name) => [name, from[name]]))
  await Promise.all(
    Object.entries(managers).map(async ([manager, { lock, run: start }]) => {
      const place = join(folder, `plain-${manager}`)
      const write = (path: string, text: string) => writeFileSync(join(place, path), text)
      mkdirSync(join(place, "src"), { recursive: true })
      const manifest = {
        name: "plain",
        private: true,
        type: "module",
        dependencies: pick(dependencies, "react", "react-dom"),
        devDependencies: {
          ...pick(versions, "@tailwindcss/vite", "@vitejs/plugin-react", "tailwindcss", "typescript", "vite"),
          ...pick(devDependencies, "@types/react", "@types/react-dom"),
        },
      }
      write("package.json", JSON.stringify(manifest, null, 2))
      write("tsconfig.json", '{ "extends": "./tsconfig.base.json", "include": ["src"] }\n')
      write(
        "tsconfig.base.json",
        readFileSync(join(app, "tsconfig.app.json"), "utf8").replace(/"paths": \{[^}]*\},?/, ""),
      )
      write(
        "vite.config.ts",
        'import tailwindcss from "@tailwindcss/vite"\nimport react from "@vitejs/plugin-react"\nexport default { plugins: [react(), tailwindcss()] }\n',
      )
      write("index.html", '<div id="root"></div><script type="module" src="/src/main.tsx"></script>\n')
      write("src/index.css", '@import "tailwindcss";\n')
      write(
        "src/main.tsx",
        `import { createRoot } from "react-dom/client"\nimport { SalesScreen } from "${screen}"\nimport "${style}"\ncreateRoot(document.getElementById("root")!).render(<SalesScreen language="en" />)\n`,
      )
      await run(manager, ["install"], place)
      const [command, ...rest] = start(packed)
      await run(command!, [...rest, "add", "screen-sales"], place)
      if (!existsSync(join(place, lock))) throw new Error(`${manager} did not install the packages in ${place}.`)
      const bin = join(place, "node_modules/.bin")
      await Promise.all([
        run(join(bin, "tsc"), ["--noEmit", "-p", "."], place),
        run(join(bin, "vite"), ["build"], place),
      ])
      const [css] = globSync("dist/assets/*.css", { cwd: place })
      const text = readFileSync(join(place, css!), "utf8")
      if (!text.includes("nacre") || !text.includes("Geist Variable"))
        throw new Error(`${manager}: the theme is missing.`)
      const { stdout } = await run(command!, [...rest, "check", "src"], place)
      if (!stdout.startsWith("0 errors")) throw new Error(`${manager}: ${stdout}`)
    }),
  )
}

async function main() {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  const address = `http://127.0.0.1:${(server.address() as AddressInfo).port}`

  await run(shadcn, ["init", "-t", "vite", "-b", "base", "-p", "nova", "-n", "app", "--yes", "--no-monorepo"], folder)
  const names = [
    ...items.map(({ name }) => name),
    ...whole.map(({ name }) => `screen-${name}`),
    ...sampleThemes.map(({ name }) => `theme-${name}`),
  ]
  writeFileSync(join(app, ".env.local"), `SEDEF_KEY=${key}\n`)
  env.SEDEF_REGISTRY = `${address}/r`
  if (way === "registry") await fromRegistry(address, names)
  else {
    const packed = await pack()
    // shadcn gave this project colors of its own, which only go when somebody says so.
    await run("npx", ["--yes", `--package=${packed}`, "sedefui", "add", ...names, "--overwrite"])
    await plainProjects(packed)
  }

  writeFileSync(join(app, "src/App.tsx"), appSource)
  mkdirSync(join(app, "src/examples"))
  for (const item of items) {
    item.examples
      .filter((example) => example.kind === "good")
      .forEach((example, index) => writeFileSync(join(app, `src/examples/${item.name}-${index}.tsx`), example.code))
  }

  for (const file of globSync(["src/components/ui/*.tsx", "src/components/screens/*", "src/lib/*.ts"], { cwd: app })) {
    if (readFileSync(join(app, file), "utf8").includes("@/registry/"))
      throw new Error(`${file} still imports from @/registry/`)
  }
  await Promise.all([
    run("npx", ["--no-install", "tsc", "--noEmit", "-p", "tsconfig.app.json"]),
    run("npx", ["--no-install", "vite", "build"]),
  ])
  const report = await checkPaths(["src"], app)
  // The papers are drawings of what other companies have printed, in their colors and not in ours.
  const mistakes = report.findings.filter(({ file, severity }) => severity === "error" && !/review-papers/.test(file))
  if (mistakes.length > 0) throw new Error(JSON.stringify(mistakes, null, 2))

  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ colorScheme: "light" })
    const problems: string[] = []
    page.on("pageerror", (error) => problems.push(error.message))
    await page.goto(address)
    await page.getByRole("button", { name: "Yes, take it" }).click()
    const text = await page.getByRole("textbox", { name: "Returns" }).innerText()
    if (!text.includes("within 14 days.")) throw new Error(`The suggestion was not taken: ${text}`)
    await paid.check(page)
    await page.getByRole("button", { name: "Invite" }).click()
    const button = page.getByRole("button", { name: "Send invite" })
    const style = await button.evaluate((element) => {
      const { borderRadius, height, fontFamily } = getComputedStyle(element)
      return {
        borderRadius,
        height,
        fontFamily,
        primary: getComputedStyle(document.documentElement).getPropertyValue("--primary").trim(),
      }
    })
    expectEqual("--primary", style.primary, tokens.light.primary)
    expectEqual("button radius", style.borderRadius, "18px")
    // In a window, an action is a little higher than a control.
    expectEqual("button height", style.height, "40px")
    expectEqual("font", style.fontFamily.split(",")[0]?.replaceAll('"', ""), "Geist Variable")
    expectEqual(
      "Geist loaded",
      await page.evaluate(() =>
        document.fonts.ready.then(() => document.fonts.check('16px "Geist Variable"', "Invite")),
      ),
      true,
    )
    await page.evaluate(() => {
      document.documentElement.classList.add("dark")
      document.documentElement.dataset.density = "compact"
    })
    expectEqual(
      "dark --primary",
      await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--primary").trim()),
      tokens.dark.primary,
    )
    expectEqual(
      "dark color-scheme",
      await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme),
      "dark",
    )
    // The sizes glide from one density to the next, so each one is read at the end of its way.
    for (const [density, height] of [
      ["comfortable", "48px"],
      ["standard", "40px"],
      ["cozy", "36px"],
      ["compact", "32px"],
      ["dense", "28px"],
    ] as const) {
      const { isGliding, reached } = await button.evaluate(async (element, density) => {
        document.documentElement.dataset.density = density
        await new Promise(requestAnimationFrame)
        const glides = document.documentElement
          .getAnimations()
          .filter((one) => one instanceof CSSTransition && one.transitionProperty === "--control-height")
        await Promise.all(document.documentElement.getAnimations().map((one) => one.finished))
        return { isGliding: glides.length > 0, reached: getComputedStyle(element).height }
      }, density)
      expectEqual(`${density} height`, reached, height)
      expectEqual(`${density} glides`, isGliding, true)
    }
    // Each sample theme brings its colors, its corner and its material, on the page and in the dark.
    const dialog = page.getByRole("dialog", { name: "Invite a member" })
    for (const { name, input } of sampleThemes)
      for (const mode of ["dark", "light"] as const) {
        const seen = await dialog.evaluate(
          async (element, { name, mode }) => {
            document.documentElement.dataset.theme = name
            document.documentElement.classList.toggle("dark", mode === "dark")
            await new Promise(requestAnimationFrame)
            await Promise.all(document.documentElement.getAnimations().map((one) => one.finished))
            const root = getComputedStyle(document.documentElement)
            return {
              primary: root
                .getPropertyValue("--primary")
                .trim()
                .replace(/^#(.)(.)(.)$/, "#$1$1$2$2$3$3"),
              corner: Number(root.getPropertyValue("--corner")),
              isGlass: getComputedStyle(element).backdropFilter !== "none",
            }
          },
          { name, mode },
        )
        expectEqual(
          `${name} ${mode}`,
          JSON.stringify(seen),
          JSON.stringify({
            primary: themeOf(name)[mode].primary,
            corner: input.corner,
            isGlass: input.material === "glass",
          }),
        )
      }
    await page.evaluate(() => {
      delete document.documentElement.dataset.theme
    })
    await page.keyboard.press("Escape")
    await page.getByRole("button", { name: "Actions for Ada" }).click()
    await page.getByRole("menuitem", { name: "Remove" }).click()
    await page.getByRole("alertdialog", { name: "Remove Ada?" }).getByRole("button", { name: "Remove member" }).click()
    await page.getByRole("dialog", { name: "Ada was removed" }).getByRole("button", { name: "Undo" }).click()
    await page.getByRole("button", { name: "Actions for Ada" }).waitFor()
    await page.getByRole("combobox", { name: "Role" }).click()
    await page.getByRole("option", { name: "Viewer" }).click()
    await page.getByRole("button", { name: /^Start/ }).click()
    await page.getByRole("button", { name: /December 24, 2026/ }).click()
    expectEqual("picked day", await page.getByRole("button", { name: /^Start/ }).textContent(), "December 24th, 2026")
    await page.getByRole("button", { name: "City" }).click()
    expectEqual(
      "sorted",
      (await page.getByRole("table", { name: "Cities" }).locator("tbody tr").allInnerTexts())
        .map((text) => text.trim())
        .join(),
      "Adana,Ordu",
    )
    await page.getByRole("checkbox", { name: "Select Adana" }).click()
    await page.getByText("1 selected").waitFor()
    await page.getByRole("button", { name: "Accept" }).click()
    await page.getByText("Accepted").waitFor()
    await page.getByRole("button", { name: "Publish" }).click({ force: true })
    await page.getByRole("dialog").getByText("Legal has to approve this first.").waitFor()
    for (const { name, pieces } of whole) {
      await page.goto(`${address}/#${name}`)
      await page.reload()
      // The search of a whole app stands on the screen only when it is open.
      for (const piece of pieces.filter((one) => one !== "app-search"))
        await page.locator(`[data-slot="${piece}"]`).first().waitFor({ state: "attached" })
    }
    expectEqual("page errors", problems.join("\n"), "")
  } finally {
    await browser.close()
  }
  console.log(`install ok: ${way}`)
}

try {
  await main()
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
} finally {
  server.close()
  server.closeAllConnections()
  if (process.env.KEEP) console.log(`kept ${app}`)
  else rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
