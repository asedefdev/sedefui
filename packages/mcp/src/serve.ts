import { existsSync } from "node:fs"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { createServer } from "./server"

/**
 * `sedefui mcp`. Not every client starts its servers in the project, so the folder can also be passed: `sedefui mcp <folder>`.
 * `whole` is the name of a package that has everything inside. stdout carries the protocol, so nothing else may be printed there.
 */
export async function serve(folder?: string, whole?: string): Promise<void> {
  const root = folder ?? process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
  if (!existsSync(root)) throw new Error(`Folder not found: ${root}`)
  await createServer({ root, whole }).connect(new StdioServerTransport())
}
