#!/usr/bin/env node
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { parseArgs } from "node:util"
import type { Items } from "./add"

const usage = `Usage: sedefui <command>

  add <name...>     Copies components, screens and themes into your project.
                    What is in Pro needs your key: SEDEF_KEY in .env.local
    --overwrite     Also replaces files that you have changed
    --dry-run       Says what would happen, and changes nothing
    --cwd <folder>  Another project than the one you are in
  list              Shows everything that can be added
  check <path...>   Checks your screens against the rules
  mcp [folder]      Starts the MCP server for coding agents

  --version         Says which version this is`

const readItems = () => JSON.parse(readFileSync(new URL("../items.json", import.meta.url), "utf8")) as Items

async function main([command, ...args]: string[]): Promise<number> {
  switch (command) {
    case "add": {
      const { values, positionals } = parseArgs({
        args,
        allowPositionals: true,
        options: {
          overwrite: { type: "boolean", short: "o", default: false },
          "dry-run": { type: "boolean", default: false },
          cwd: { type: "string", default: "." },
        },
      })
      if (positionals.length === 0)
        throw new Error('Which one? Such as: sedefui add button. "sedefui list" shows everything.')
      const { add } = await import("./add")
      await add(positionals, readItems(), {
        cwd: resolve(values.cwd),
        overwrite: values.overwrite,
        dryRun: values["dry-run"],
      })
      return 0
    }
    case "list": {
      const { items, paid } = readItems()
      const width = Math.max(...items.map(({ name }) => name.length))
      console.log(items.map(({ name, title }) => `${name.padEnd(width)}  ${title}`).join("\n"))
      console.log(`\nIn Sedef UI Pro, for which you need a key: ${paid.join(", ")}`)
      return 0
    }
    case "check":
      return (await import("@sedef/check")).runCheck(args)
    case "mcp":
      await (await import("@sedef/mcp")).serve(args[0])
      return 0
    case "--version":
    case "-v":
      console.log(
        (JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version: string }).version,
      )
      return 0
    case undefined:
    case "help":
    case "--help":
    case "-h":
      console.log(usage)
      return 0
    default:
      throw new Error(`There is no command ${command}.\n\n${usage}`)
  }
}

// exitCode instead of exit(), so a long report is not cut off when stdout is a pipe.
main(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code
  },
  (error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 2
  },
)
