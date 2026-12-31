import { parseArgs } from "node:util"
import { checkPaths, type CheckReport } from "./check-paths"

const usage = (name: string) => `Usage: ${name} check <path...> [--json]

Checks .tsx and .jsx files against the Sedef rules.
Exits 1 when there is an error, 0 when there are only warnings, 2 when it cannot run.`

const count = (amount: number, word: string) => `${amount} ${word}${amount === 1 ? "" : "s"}`

function format(report: CheckReport): string {
  const lines = report.findings.map(
    (f) => `${f.file}:${f.line}:${f.column} ${f.severity} ${f.check} ${f.message}\n  ${f.fix}`,
  )
  return [
    ...lines,
    `${count(report.errors, "error")}, ${count(report.warnings, "warning")} in ${count(report.files, "file")}`,
  ].join("\n")
}

/** `sedefui check`, with what follows it. `name` is what the command is called. Returns the exit code. */
export async function runCheck(args: string[], name = "sedefui"): Promise<number> {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { json: { type: "boolean", default: false }, help: { type: "boolean", short: "h", default: false } },
  })
  if (values.help) {
    console.log(usage(name))
    return 0
  }
  if (positionals.length === 0) throw new Error(usage(name))
  const report = await checkPaths(positionals, process.cwd())
  console.log(values.json ? JSON.stringify(report, null, 2) : format(report))
  return report.errors > 0 ? 1 : 0
}
