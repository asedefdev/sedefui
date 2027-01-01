import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js"
import { createServer } from "@sedef/mcp"
import { expect, test } from "vitest"

const root = fileURLToPath(new URL("../../..", import.meta.url))
const read = (path: string) => readFileSync(join(root, path), "utf8")
const json = (path: string) => JSON.parse(read(path))
const skill = read("plugin/skills/build/SKILL.md")

test("the marketplace leads to the plugin, and both say the same of it", () => {
  const [entry, ...others] = json(".claude-plugin/marketplace.json").plugins
  expect(others).toEqual([])
  const manifest = json(join(entry.source, ".claude-plugin/plugin.json"))
  expect(manifest).toMatchObject({ name: entry.name, description: entry.description })
  // Without a version, everybody gets what is on main. With one, an update that forgets to raise it reaches nobody.
  expect([entry.version, manifest.version]).toEqual([undefined, undefined])
  for (const file of [".mcp.json", "hooks/hooks.json", "README.md"])
    expect(existsSync(join(root, entry.source, file))).toBe(true)
  expect(read("plugin/README.md")).toContain(`claude plugin install ${entry.name}@sedef`)
})
test("it starts the server with the very command of the README, so that two do not run", () => {
  const block = read("README.md").match(/```json\n(.*mcpServers.*)\n```/)![1]!
  expect(json("plugin/.mcp.json")).toEqual(JSON.parse(block))
})
test("every file with JSX is checked, however it is written", () => {
  const [{ matcher, hooks }] = json("plugin/hooks/hooks.json").hooks.PostToolUse
  expect(matcher).toBe("Write|Edit")
  expect(hooks.map((hook: { if: string }) => hook.if).sort()).toEqual([
    "Edit(*.jsx)",
    "Edit(*.tsx)",
    "Write(*.jsx)",
    "Write(*.tsx)",
  ])
  for (const { command } of hooks) expect(command).toBe("npx -y --prefer-offline sedefui@latest check --hook")
})
test("the skill is short, and names every tool that there is", async () => {
  const [client, server] = InMemoryTransport.createLinkedPair()
  await createServer({ root }).connect(server)
  const agent = new Client({ name: "test", version: "0" })
  await agent.connect(client)
  for (const { name } of (await agent.listTools()).tools) expect(skill).toContain(`\`${name}\``)
  // The description is read in every session, the rest only when it is used.
  expect(skill.match(/^description: (.*)$/m)![1]!.length).toBeLessThan(300)
  expect(skill.length).toBeLessThan(3200)
  expect(skill).toContain("sedef-ignore <check>: <reason>")
})
