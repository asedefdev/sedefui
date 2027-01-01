#!/usr/bin/env node
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { parseArgs } from "node:util"
import type { Items } from "./add"
import { self } from "./self"

const usage = `Usage: ${self.name} <command>

  add <name...>     Copies components, screens, examples and themes into your project.${
    self.isWhole
      ? ""
      : `
                    What is in Pro needs your key: SEDEF_KEY in .env.local`
  }
    --overwrite     Takes our newest version of what you name, also where you
                    have changed it. Everything else stays as it is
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
        throw new Error(`Which one? Such as: ${self.name} add button. "${self.name} list" shows everything.`)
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
      // An example has the name of its component, so one line says it for all of them.
      const isExample = (name: string) => name.startsWith("example-")
      const shown = items.filter(({ name }) => !isExample(name))
      const width = Math.max(...shown.map(({ name }) => name.length))
      console.log(shown.map(({ name, title }) => `${name.padEnd(width)}  ${title}`).join("\n"))
      if (paid.length > 0)
        console.log(
          `\nIn Sedef UI Pro, for which you need a key: ${paid.filter((name) => !isExample(name)).join(", ")}`,
        )
      const example = [...items.map(({ name }) => name), ...paid].find(isExample)
      if (example)
        console.log(
          `\nPro components also come with a working example. Put example- before the name: ${self.name} add ${example}`,
        )
      return 0
    }
    case "check":
      return (await import("@sedef/check")).runCheck(args, self.name)
    case "mcp":
      await (await import("@sedef/mcp")).serve(args[0], self.isWhole ? self.name : undefined)
      return 0
    case "--version":
    case "-v":
      console.log(self.version)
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
