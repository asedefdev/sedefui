#!/usr/bin/env node
import { readFileSync } from "node:fs"
import { basename, resolve } from "node:path"
import { createInterface } from "node:readline/promises"
import { parseArgs } from "node:util"
import type { Items } from "./add"
import { command as ours, self } from "./self"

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
  search <words...> Finds what fits a need, such as "approve invoices"
  show <name>       Says when to use it, its parts and how to install it.
                    "show guidelines" has the rules for whole screens
  list              Shows everything that can be added
  check <path...>   Checks your screens against the rules
  guide             Tells coding agents in this project how to use Sedef UI, with
                    a few lines in AGENTS.md. Takes --dry-run and --cwd, too
  mcp [folder]      Starts the MCP server for coding agents

  --version         Says which version this is`

const readItems = () => JSON.parse(readFileSync(new URL("../items.json", import.meta.url), "utf8")) as Items

/** Asks a person before anything is written into the files that their agents read. Where nobody can answer, it only names the command. */
async function offerGuide(cwd: string) {
  const { guideFiles, hasGuide, writeGuide } = await import("./guide")
  if (hasGuide(cwd)) return
  const files = guideFiles(cwd).join(" and ")
  if (!process.stdin.isTTY || !process.stdout.isTTY || process.env.CI) {
    console.log(`\nTo tell coding agents how to use Sedef UI, with a few lines in ${files}: ${ours} guide`)
    return
  }
  const line = createInterface({ input: process.stdin, output: process.stdout })
  const answer = await line.question(
    `\nDo you work with a coding agent? A few lines in ${files} tell it how to find and use Sedef UI. Add them? (y/N) `,
  )
  line.close()
  if (/^y(es)?$/i.test(answer.trim())) writeGuide(cwd, {})
  else console.log(`Nothing was added. For later: ${ours} guide`)
}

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
      const cwd = resolve(values.cwd)
      const { files } = await add(positionals, readItems(), {
        cwd,
        overwrite: values.overwrite,
        dryRun: values["dry-run"],
      })
      // The theme comes only once, so nobody is asked a second time.
      const isFirst = files.some(({ path, state }) => basename(path) === "sedef.css" && state === "new")
      if (isFirst && !values["dry-run"]) await offerGuide(cwd)
      return 0
    }
    case "search":
    case "show": {
      const asked = args.join(" ").trim()
      if (asked === "")
        throw new Error(
          command === "search"
            ? `What for? Such as: ${ours} search "approve invoices"`
            : `Which one? Such as: ${ours} show button`,
        )
      const { searchText, showText } = await import("./show")
      console.log(command === "search" ? searchText(asked) : showText(asked, process.cwd()))
      return 0
    }
    case "guide": {
      const { values } = parseArgs({
        args,
        options: { "dry-run": { type: "boolean", default: false }, cwd: { type: "string", default: "." } },
      })
      const { writeGuide } = await import("./guide")
      writeGuide(resolve(values.cwd), { dryRun: values["dry-run"] })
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
      // For the plugin: what an agent has just written comes in on stdin.
      if (args[0] === "--hook") return (await import("./hook")).runHook()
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
