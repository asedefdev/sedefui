# Sedef UI

React components for screens on which people and agents work together, **built on shadcn and Base UI. You own the components as source code.**

This package copies them into your project. Your app never depends on it: no Sedef package among your dependencies, and no call to a server. What is free needs no key and no account.

You need React 19 and Tailwind CSS 4.

| Package manager | Add components                                    |
| --------------- | ------------------------------------------------- |
| npm             | `npx sedefui@latest add button field dialog`      |
| pnpm            | `pnpm dlx sedefui@latest add button field dialog` |
| yarn            | `yarn dlx sedefui@latest add button field dialog` |
| bun             | `bunx sedefui@latest add button field dialog`     |

Yarn 1 has no `dlx`. Use the line for npm there: whatever the lockfile in your project says is what installs the packages.

| Command                  | What it does                                                            |
| ------------------------ | ----------------------------------------------------------------------- |
| `sedefui add <name>`     | Copies components, whole screens and themes, with everything they need  |
| `sedefui search <words>` | Finds what fits a need, such as "approve invoices"                      |
| `sedefui show <name>`    | Says when to use it, its parts and how to install it                    |
| `sedefui list`           | Shows everything that can be added                                      |
| `sedefui check <path>`   | Checks your screens against the rules, for people and for CI            |
| `sedefui guide`          | Tells coding agents in your project how to use all this, in `AGENTS.md` |
| `sedefui mcp`            | Starts the MCP server, so that your coding agent knows the rules        |

The first `add` in a project asks whether your coding agent should know about Sedef UI, and writes nothing without a yes. `guide` adds the same lines later, and brings them up to date. Everything else in those files stays as it is.

`add` never replaces a file that you have changed. With `--overwrite` it does, but only for what you name: `add dialog --overwrite` takes the newest dialog and leaves your button and your colors alone. With `--dry-run` it only says what it would do. The source of what is free is inside this package, so it also works with an internal npm mirror.

## Sedef UI Pro

The larger components and most of the whole screens belong to [Sedef UI Pro](https://sedefui.dev/pricing), and that page says from when it can be bought. They are added with the same command, for a key. Put it into `.env.local` in the folder of your app:

```sh
SEDEF_KEY=your key
```

Then `npx sedefui@latest add board` works like every other line above. To start from something that already works, write `npx sedefui@latest add example-board`: it brings the component together with an example and its sample data. In CI, set `SEDEF_KEY` in the environment instead. `add` sends the key to sedefui.dev and nowhere else, together with the name of the component. Keep it out of your repository. The code that you have added is in your project and needs no key.

More at [sedefui.dev](https://sedefui.dev) and on [GitHub](https://github.com/asedefdev/sedefui).

## License

The code is under the MIT license, and so is what `add` copies into your project. The name "Sedef UI" and the logo are not part of it.
