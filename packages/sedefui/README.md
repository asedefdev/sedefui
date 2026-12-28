# Sedef UI

React components for screens on which people and agents work together, **built on shadcn and Base UI. You own the components as source code.**

This package copies them into your project. Your app never depends on it: no Sedef package among your dependencies, no key, no account and no call to a server.

You need React 19 and Tailwind CSS 4.

| Package manager | Add components                                    |
| --------------- | ------------------------------------------------- |
| npm             | `npx sedefui@latest add button field dialog`      |
| pnpm            | `pnpm dlx sedefui@latest add button field dialog` |
| yarn            | `yarn dlx sedefui@latest add button field dialog` |
| bun             | `bunx sedefui@latest add button field dialog`     |

Yarn 1 has no `dlx`. Use the line for npm there: whatever the lockfile in your project says is what installs the packages.

| Command                | What it does                                                           |
| ---------------------- | ---------------------------------------------------------------------- |
| `sedefui add <name>`   | Copies components, whole screens and themes, with everything they need |
| `sedefui list`         | Shows everything that can be added                                     |
| `sedefui check <path>` | Checks your screens against the rules, for people and for CI           |
| `sedefui mcp`          | Starts the MCP server, so that your coding agent knows the rules       |

`add` never replaces a file that you have changed, unless you add `--overwrite`. With `--dry-run` it only says what it would do. The source is inside this package, so it also works with an internal npm mirror.

More at [sedefui.dev](https://sedefui.dev) and on [GitHub](https://github.com/asedefdev/sedefui).

## License

The code is under the MIT license, and so is what `add` copies into your project. The name "Sedef UI" and the logo are not part of it.
