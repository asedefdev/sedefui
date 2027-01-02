import { realpath } from "node:fs/promises"
import { isAbsolute, relative, resolve, sep } from "node:path"
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js"
import { checkPaths, type CheckReport, checkSource } from "@sedef/check"
import {
  closest,
  type GuidelineTopic,
  guidelines,
  installCommand,
  loadCatalog,
  type Screen,
  screens,
  search,
} from "@sedef/rules"
import { findKey } from "@sedef/rules/key"
import { z } from "zod"

const instructions = (isWhole: boolean) =>
  `Sedef UI components are installed as source code. Before you build a screen, use search and get_item to pick components and read their rules, and get_guidelines for layout, density, copy, states and motion. Search also finds whole ready screens, whose names start with screen-: when one is close to what you build, install it, or read it, and put the real data in. ${
    isWhole
      ? "This project has all of Sedef UI Pro: every item can be installed, whatever its tier, and none needs a key."
      : "The rules of every item are open, but the code of one whose tier is pro needs a key, and get_item says whether this project has one. If it has none, tell the person before you choose that item, and name the free one that comes closest."
  } After you write or change JSX, run check and fix every error.`

const readOnly = { readOnlyHint: true, openWorldHint: false }
const topics = Object.keys(guidelines) as [GuidelineTopic, ...GuidelineTopic[]]

const succeed = (
  structuredContent: Record<string, unknown>,
  text = JSON.stringify(structuredContent),
): CallToolResult => ({ content: [{ type: "text", text }], structuredContent })
const fail = (message: string): CallToolResult => ({ content: [{ type: "text", text: message }], isError: true })

/** A screen as an item. Its file is where the install command puts it. */
const asItem = ({ name, title, tier, summary, useWhen, avoidWhen, pieces, component, file, languages }: Screen) => ({
  name: `screen-${name}`,
  title,
  kind: "screen",
  tier,
  summary,
  useWhen,
  avoidWhen,
  component,
  file: `components/screens/${file}.tsx`,
  madeOf: pieces,
  languages,
})
const isInside = (root: string, path: string) => {
  const way = relative(root, path)
  return way !== ".." && !way.startsWith(`..${sep}`) && !isAbsolute(way)
}

/** Checks a path only after links are resolved, so nothing outside the project is ever read. */
async function checkInside(root: string, path: string): Promise<CheckReport> {
  const outside = new Error(`${path} is outside the project. Pass a path inside ${root}.`)
  const realRoot = await realpath(root)
  const target = resolve(root, path)
  if (!isInside(root, target) && !isInside(realRoot, target)) throw outside
  const realTarget = await realpath(target).catch(() => {
    throw new Error(`Path not found: ${path}`)
  })
  if (!isInside(realRoot, realTarget)) throw outside
  return checkPaths([realTarget], realRoot)
}

/** What an agent has to know before it chooses a Pro item. The key itself is not for its eyes, and the command finds it alone. */
const proNote = (hasKey: boolean) => ({
  hasKey,
  note: hasKey
    ? "This is a Pro item, and this project has a key. The install command uses it by itself: do not read, print or pass it."
    : "This is a Pro item, and this project has no key, so it cannot be installed yet. Tell the person before you choose it. Whoever has a key puts it into .env.local as SEDEF_KEY: do not ask for it here. About Pro: https://sedefui.dev/pricing",
})

/** The MCP server. It reads the catalog, and checks only files inside root. `whole` is the name of a package that has Pro inside. */
export function createServer({ root, whole }: { root: string; whole?: string }): McpServer {
  const catalog = loadCatalog()
  const names = [...catalog.map((item) => item.name), ...screens.map(({ name }) => `screen-${name}`)]
  const server = new McpServer({ name: "sedef", version: "0.1.0" }, { instructions: instructions(whole !== undefined) })

  const found = z.array(z.object({ name: z.string(), tier: z.enum(["free", "pro"]), why: z.string() }))

  server.registerTool(
    "search",
    {
      title: "Search Sedef items",
      description:
        "Find the right Sedef UI piece by what you need, in a few English words: 'approve payments', 'customer detail page' or 'date range'. Returns at most five, the best first, each with one sentence that says why. A name that starts with screen- is a whole ready screen: when one is close, it saves the most work.",
      inputSchema: { query: z.string().min(1) },
      outputSchema: { items: found },
      annotations: readOnly,
    },
    ({ query }) => {
      const items = search(query)
      return items.length > 0
        ? succeed({ items })
        : succeed(
            { items },
            `Nothing matches "${query}". Say what the person does there, or what such a thing is usually called, as in "approve invoices" or "date range".`,
          )
    },
  )

  server.registerTool(
    "get_item",
    {
      title: "Get a Sedef item",
      description:
        "Get one item's rules: when to use it, parts, variants, accessibility, good and bad examples, and its install command. A Pro component has a second one that also brings a working example. For a screen, when to start from it, what it is made of and where it is installed. For a Pro item, whether this project has the key it needs, if it needs one.",
      inputSchema: { name: z.string() },
      outputSchema: {
        item: z.looseObject({ name: z.string() }),
        install: z.string(),
        installExample: z.string().optional(),
        pro: z.object({ hasKey: z.boolean(), note: z.string() }).optional(),
      },
      annotations: readOnly,
    },
    ({ name }) => {
      const screen = screens.find((entry) => `screen-${entry.name}` === name)
      const item = screen ? asItem(screen) : catalog.find((entry) => entry.name === name)
      if (!item)
        return fail(
          `Sedef has no item named "${name}". Close to it are ${closest(name, names, 5).join(", ")}. To find one by what it does, use search.`,
        )
      const commandFor = (one: string) => (whole ? `npx ${whole} add ${one}` : installCommand(one))
      return succeed({
        item,
        install: commandFor(name),
        ...(item.tier === "pro" && item.kind === "component" && { installExample: commandFor(`example-${name}`) }),
        ...(item.tier === "pro" && !whole && { pro: proNote(findKey(root) !== undefined) }),
      })
    },
  )

  server.registerTool(
    "get_guidelines",
    {
      title: "Get design guidelines",
      description: "Get the design rules that apply to whole screens. Leave topic out for all of them.",
      inputSchema: { topic: z.enum(topics).optional() },
      outputSchema: { guidelines: z.partialRecord(z.enum(topics), z.array(z.string())) },
      annotations: readOnly,
    },
    ({ topic }) => succeed({ guidelines: topic ? { [topic]: guidelines[topic] } : guidelines }),
  )

  server.registerTool(
    "check",
    {
      title: "Check code",
      description:
        "Check JSX or TSX against the Sedef rules. Pass either code, or a file or folder path in the project.",
      inputSchema: { code: z.string().optional(), path: z.string().optional() },
      outputSchema: {
        files: z.number(),
        errors: z.number(),
        warnings: z.number(),
        findings: z.array(
          z.object({
            file: z.string(),
            line: z.number(),
            column: z.number(),
            check: z.string(),
            severity: z.enum(["error", "warning"]),
            message: z.string(),
            fix: z.string(),
          }),
        ),
      },
      annotations: readOnly,
    },
    async ({ code, path }) => {
      if ((code === undefined) === (path === undefined)) return fail("Pass either code or path, not both.")
      if (path !== undefined) {
        try {
          return succeed({ ...(await checkInside(root, path)) })
        } catch (error) {
          return fail(error instanceof Error ? error.message : String(error))
        }
      }
      const findings = checkSource(code!, "code.tsx")
      const errors = findings.filter((finding) => finding.severity === "error").length
      return succeed({ files: 1, errors, warnings: findings.length - errors, findings })
    },
  )

  return server
}
