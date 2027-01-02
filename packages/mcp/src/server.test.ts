import { spawn, spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createInterface } from "node:readline"
import { fileURLToPath } from "node:url"
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js"
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js"
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js"
import { loadCatalog, screens } from "@sedef/rules"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { createServer } from "./server"

const bad = `export const A = () => <button type="button">Save</button>`
let folder: string
let root: string
let client: Client

beforeEach(async () => {
  vi.stubEnv("SEDEF_KEY", undefined)
  folder = mkdtempSync(join(tmpdir(), "sedef-mcp-"))
  root = join(folder, "project")
  mkdirSync(join(root, "src"), { recursive: true })
  writeFileSync(join(folder, "secret.tsx"), `export const secret = <button className="bg-red-500">x</button>`)
  client = await connect()
})
afterEach(async () => {
  await client.close()
  vi.unstubAllEnvs()
  rmSync(folder, { recursive: true, force: true })
})

async function connect(whole?: string) {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair()
  const client = new Client({ name: "test", version: "0" })
  await Promise.all([createServer({ root, whole }).connect(serverSide), client.connect(clientSide)])
  return client
}
const call = async (name: string, args: Record<string, unknown> = {}) =>
  (await client.callTool({ name, arguments: args })) as CallToolResult
const text = (result: CallToolResult) => result.content.map((part) => (part.type === "text" ? part.text : "")).join("")

test("lists exactly search, get_item, get_guidelines and check, all read-only", async () => {
  const { tools } = await client.listTools()
  expect(tools.map((tool) => tool.name).sort()).toEqual(["check", "get_guidelines", "get_item", "search"])
  for (const tool of tools)
    expect(tool.annotations, tool.name).toMatchObject({ readOnlyHint: true, openWorldHint: false })
})
test.each([
  ["modal", "dialog"],
  ["Button", "button"],
  ["brand colors", "theme"],
  ["a text input", "input"],
  ["buttons", "button"],
  ["dialogs", "dialog"],
  ["inputs", "input"],
  ["popup", "dialog"],
  ["textbox", "input"],
  ["form", "field"],
  ["dark mode", "theme"],
  ["a button for the form", "button"],
  ["dropdown", "dropdown-menu"],
  ["autocomplete", "combobox"],
  ["confirm delete", "alert-dialog"],
  ["notification", "toast"],
  ["drawer", "sheet"],
  ["status label", "badge"],
  ["date input", "date-picker"],
  ["calendar", "schedule"],
  ["planner", "schedule"],
  ["time picker", "time-field"],
  ["countdown", "time-left"],
  ["recurrence", "repeat"],
  ["number input", "number-field"],
  ["slider", "slider"],
  ["quarter", "month-picker"],
  ["stars", "rating"],
  ["tags", "tag-list"],
  ["notification center", "inbox"],
  ["snooze", "inbox"],
  ["inline comments", "comments"],
  ["save bar", "unsaved-changes"],
  ["share dialog", "share"],
  ["orchestration", "agent-team"],
  ["learned facts", "agent-memory"],
  ["monthly budget", "agent-spending"],
  ["evals", "test-set"],
  ["csv import", "column-match"],
  ["import review", "row-check"],
  ["spreadsheet", "paste-table"],
  ["ocr", "document-check"],
  ["app shell", "app-frame"],
  ["user menu", "account-menu"],
  ["workspace switcher", "account-menu"],
  ["global search", "app-search"],
  ["product tour", "app-help"],
  ["role permissions", "role-reach"],
  ["rbac", "role-reach"],
  ["user roles", "role-reach"],
  ["invite members", "invite"],
  ["team invitation", "invite"],
  ["api keys", "access-keys"],
  ["secret rotation", "access-keys"],
  ["active sessions", "sign-ins"],
  ["logged in devices", "sign-ins"],
])("search '%s' returns %s first", async (query, name) => {
  const { structuredContent } = await call("search", { query })
  const { items } = structuredContent as { items: { name: string }[] }
  expect(items.find((item) => !item.name.startsWith("screen-"))).toEqual({
    name,
    why: expect.stringMatching(/\.$/),
    tier: expect.stringMatching(/^(free|pro)$/),
  })
})
test("search ignores words that say nothing", async () => {
  expect((await call("search", { query: "the one for this" })).structuredContent).toEqual({ items: [] })
})
test("search without a match returns no items and says how to ask", async () => {
  const result = await call("search", { query: "hologram" })
  expect(result.structuredContent).toEqual({ items: [] })
  expect(text(result)).toContain("approve invoices")
})
test("get_item returns rules and install command", async () => {
  const result = await call("get_item", { name: "button" })
  const item = loadCatalog().find((entry) => entry.name === "button")
  expect(result.structuredContent).toEqual({ item, install: "npx sedefui@latest add button" })
  expect(JSON.parse(text(result))).toEqual(result.structuredContent)
})
test.each([
  ["calendar", "screen-calendar"],
  ["a page where we see our agents", "screen-agents"],
  ["sales dashboard", "screen-sales"],
  ["task board", "screen-tasks"],
  ["login page", "screen-sign-in"],
  ["settings page", "screen-organisation"],
  ["customer detail page", "screen-record"],
  ["users and roles admin page", "screen-members"],
  ["inventory stock running out", "screen-stock"],
  ["approve payments before they go out", "screen-payment-day"],
  ["show what the agent did overnight", "screen-night"],
])("search '%s' puts %s first, a whole screen", async (query, name) => {
  const { structuredContent } = await call("search", { query })
  expect((structuredContent as { items: { name: string }[] }).items[0]?.name).toBe(name)
})
test("an answer of the search is short, whatever is asked", async () => {
  const all = loadCatalog().map(({ title, keywords }, at) => (at % 2 === 0 ? title : (keywords[0] ?? title)))
  for (const query of [...all, "a dashboard page with a table, a chart and filters for an agent"]) {
    const result = await call("search", { query })
    expect((result.structuredContent as { items: object[] }).items.length, query).toBeLessThanOrEqual(5)
    // About 300 tokens.
    expect(text(result).length, query).toBeLessThan(1200)
  }
})
test("get_item of a Pro item says whether this project has a key, and never which", async () => {
  const { name } = loadCatalog().find(({ tier }) => tier === "pro")!
  const pro = async (item: string) => {
    const result = await call("get_item", { name: item })
    expect(text(result)).not.toContain("sedef_live")
    return result.structuredContent as {
      pro?: { hasKey: boolean; note: string }
      install: string
      installExample?: string
    }
  }
  const without = await pro(name)
  expect(without.pro).toEqual({ hasKey: false, note: expect.stringContaining("https://sedefui.dev/pricing") })
  expect(without.install).toBe(`npx sedefui@latest add ${name}`)
  expect(without.installExample).toBe(`npx sedefui@latest add example-${name}`)
  // Somebody sets it while the server runs.
  writeFileSync(join(root, ".env.local"), "SEDEF_KEY=sedef_live_txn01habc_secret\n")
  expect((await pro(name)).pro).toEqual({ hasKey: true, note: expect.stringContaining("install command") })
  expect((await pro("screen-calendar")).pro?.hasKey).toBe(true)
  expect(await pro("button")).not.toHaveProperty("pro")
})
test("with everything inside the package, nothing needs a key, and the command is the one of that package", async () => {
  const whole = await connect("everything")
  expect(whole.getInstructions()).toContain("none needs a key")
  const { name } = loadCatalog().find(({ tier }) => tier === "pro")!
  const { structuredContent } = await whole.callTool({ name: "get_item", arguments: { name } })
  expect(structuredContent).toMatchObject({ install: `npx everything add ${name}` })
  expect(structuredContent).not.toHaveProperty("pro")
  await whole.close()
})
test("get_item says what a screen is made of, and where it is installed", async () => {
  const { structuredContent } = await call("get_item", { name: "screen-calendar" })
  expect(structuredContent).toMatchObject({
    item: {
      kind: "screen",
      component: "TimeScreen",
      file: "components/screens/time-screen.tsx",
      madeOf: expect.arrayContaining(["schedule"]),
    },
    install: "npx sedefui@latest add screen-calendar",
  })
})
test("every screen says when to start from it, and what to take instead is there", async () => {
  const known = new Set([...loadCatalog().map(({ name }) => name), ...screens.map(({ name }) => `screen-${name}`)])
  for (const { name, useWhen, avoidWhen } of screens) {
    const { structuredContent } = await call("get_item", { name: `screen-${name}` })
    expect(structuredContent, name).toMatchObject({ item: { useWhen, avoidWhen } })
    expect(useWhen.length, name).toBeGreaterThan(0)
    for (const text of [...useWhen, ...avoidWhen.map(({ when }) => when)]) expect(text, name).toMatch(/^[A-Z].*\.$/)
    for (const { use } of avoidWhen) {
      expect(known, `${name} points to ${use}`).toContain(use)
      expect(use).not.toBe(`screen-${name}`)
    }
  }
})
test("get_item with an unknown name is an error that names the closest", async () => {
  const result = await call("get_item", { name: "buton" })
  expect(result.isError).toBe(true)
  expect(text(result)).toMatch(/named "buton".* button,/)
  expect(text(result).length).toBeLessThan(300)
})
test("get_guidelines returns one topic or all", async () => {
  const one = (await call("get_guidelines", { topic: "copy" })).structuredContent as { guidelines: object }
  expect(Object.keys(one.guidelines)).toEqual(["copy"])
  const all = (await call("get_guidelines")).structuredContent as { guidelines: object }
  expect(Object.keys(all.guidelines)).toEqual(["layout", "density", "copy", "states", "motion"])
})
test("check reports findings for code", async () => {
  expect((await call("check", { code: bad })).structuredContent).toMatchObject({
    files: 1,
    errors: 1,
    warnings: 0,
    findings: [{ check: "no-raw-element", line: 1 }],
  })
})
test("check reports findings for a path in the project", async () => {
  writeFileSync(join(root, "src/a.tsx"), bad)
  expect((await call("check", { path: "src" })).structuredContent).toMatchObject({
    files: 1,
    errors: 1,
    findings: [{ file: "src/a.tsx" }],
  })
})
test("check rejects both or neither of code and path", async () => {
  for (const args of [{}, { code: bad, path: "src" }]) {
    const result = await call("check", args)
    expect(result.isError).toBe(true)
    expect(text(result)).toMatch(/either code or path/)
  }
})
test("check rejects a path outside root", async () => {
  symlinkSync(join(folder, "secret.tsx"), join(root, "link.tsx"))
  for (const path of ["../secret.tsx", "../missing.tsx", join(folder, "secret.tsx"), "link.tsx", ".."]) {
    const result = await call("check", { path })
    expect(result.isError, path).toBe(true)
    expect(text(result), path).toMatch(/outside the project/)
    expect(text(result), path).not.toMatch(/bg-red-500|no-raw/)
  }
})
test("check does not follow links out of a folder in the project", async () => {
  symlinkSync(join(folder, "secret.tsx"), join(root, "src/link.tsx"))
  symlinkSync(folder, join(root, "src/linked"))
  expect(text(await call("check", { path: "src" }))).toContain("No .tsx or .jsx files")
})
test("check says when a path does not exist", async () => {
  const result = await call("check", { path: "src/missing.tsx" })
  expect(result.isError).toBe(true)
  expect(text(result)).toContain("Path not found: src/missing.tsx")
})
test("stdio server prints nothing but protocol messages on stdout", async () => {
  writeFileSync(join(root, "src/a.tsx"), bad)
  const cli = fileURLToPath(new URL("../../sedefui/src/cli.ts", import.meta.url))
  const child = spawn(process.execPath, ["--import", import.meta.resolve("tsx"), cli, "mcp"], { cwd: root })
  const send = (message: object) => child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`)
  const replies: { jsonrpc: string; id: number; result: object }[] = []
  send({
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "0" } },
  })
  send({ method: "notifications/initialized" })
  send({ id: 2, method: "tools/call", params: { name: "check", arguments: { path: "src" } } })
  for await (const line of createInterface({ input: child.stdout })) {
    replies.push(JSON.parse(line))
    if (replies.length === 2) child.stdin.end()
  }
  expect(replies.map((reply) => [reply.jsonrpc, reply.id])).toEqual([
    ["2.0", 1],
    ["2.0", 2],
  ])
  expect(replies[1]?.result).toMatchObject({ structuredContent: { files: 1, errors: 1 } })
})

test.each([
  ["the folder it is given", (project: string) => ({ args: [project], env: {} })],
  ["the project folder Claude Code names", (project: string) => ({ args: [], env: { CLAUDE_PROJECT_DIR: project } })],
])("the server reads %s, wherever it starts", async (_, start) => {
  writeFileSync(join(root, "src/a.tsx"), bad)
  const { args, env } = start(root)
  const transport = new StdioClientTransport({
    command: process.execPath,
    cwd: folder,
    env,
    args: [
      "--import",
      import.meta.resolve("tsx"),
      fileURLToPath(new URL("../../sedefui/src/cli.ts", import.meta.url)),
      "mcp",
      ...args,
    ],
  })
  const outside = new Client({ name: "test", version: "0" })
  await outside.connect(transport)
  expect((await outside.callTool({ name: "check", arguments: { path: "src" } })).structuredContent).toMatchObject({
    files: 1,
    errors: 1,
  })
  await outside.close()
})
test("the server says so when its folder does not exist", () => {
  const cli = fileURLToPath(new URL("../../sedefui/src/cli.ts", import.meta.url))
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    ["--import", import.meta.resolve("tsx"), cli, "mcp", "${workspaceFolder}"],
    { encoding: "utf8" },
  )
  expect({ status, stdout }).toEqual({ status: 2, stdout: "" })
  expect(stderr).toContain("Folder not found: ${workspaceFolder}")
})
