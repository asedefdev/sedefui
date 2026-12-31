# Contributing

Thank you for looking into Sedef UI. A small fix, a clear bug report and a better sentence all help.

## Before you start

- **A bug:** open an issue with the bug form. A short example that shows it is worth more than a long text.
- **A new component or a new prop:** open an issue first. Every part has to follow one language, so it is better to agree on the idea before you write it.
- **A security problem:** see [SECURITY.md](SECURITY.md).

## Run it

You need Node 24 and pnpm.

```bash
pnpm install
pnpm exec playwright install chromium
pnpm registry:build
pnpm dev
```

The page at `http://localhost:4340` shows every free component, with a switch for all that a change has to survive: theme, density, material, light and dark, and right to left. It also serves the registry from `/r`, which shadcn can install from: add `{ "registries": { "@sedef": "http://localhost:4340/r/{name}.json" } }` to a `components.json`.

To try the command that customers use, run `pnpm build` and then, in another project, `node <this folder>/packages/sedefui/dist/cli.mjs add button`.

This repository holds everything that is free. The components of Sedef UI Pro and the website are in another one, which takes over every change from here. Only the rules of the paid components are here, so their `tier` says `pro` and their source is missing.

## What is where

| Path               | What it is                                                                                                                                      |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `registry/sedef`   | Theme and components. Every item has a `*.rules.ts` file beside it.                                                                             |
| `packages/rules`   | `@sedef/rules`: rule types, screen guidelines and the generated catalog.                                                                        |
| `packages/check`   | `@sedef/check`: what `sedefui check` looks for.                                                                                                 |
| `packages/mcp`     | `@sedef/mcp`: the MCP server for agents.                                                                                                        |
| `packages/sedefui` | `sedefui`, the one package on npm: `add`, `list`, `check` and `mcp`. The others are built into it, together with the source of every free item. |
| `examples`         | A live example of every free component, and the page above.                                                                                     |

## Commands

| Command               | What it does                                                                                                         |
| --------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `pnpm format`         | Formats everything with Prettier. `pnpm format:check` only looks.                                                    |
| `pnpm lint`           | Looks for mistakes with Oxlint. `.oxlintrc.json` says why a rule is off.                                             |
| `pnpm typecheck`      | Types in every package                                                                                               |
| `pnpm test`           | Unit tests, and component tests in a real browser                                                                    |
| `pnpm registry:build` | Rebuilds the registry and the catalog from the rules                                                                 |
| `pnpm test:install`   | Installs every item into new projects, from the packed npm package and from the registry, then builds and opens them |
| `pnpm dev`            | Shows the examples                                                                                                   |

## Add a component

1. Write `registry/sedef/ui/<name>.test.tsx` first: behavior, keyboard and axe.
2. Write `<name>.tsx`. Use token classes and logical directions, and keep user-facing text out of it. Say in one sentence what each exported part is.
3. Write `<name>.rules.ts` with at least one good and one bad example. The tests run the checker on both.
4. Add a live example in `examples` and list it in `index.ts` there.
5. Run `pnpm registry:build` and commit the generated files. The docs, the checker and the MCP server pick the component up from there.
6. Look at it with `pnpm dev`, with every switch.

To add a screen, write it in `examples`, with nothing outside that folder but the components, and list it in `packages/rules/src/screens.ts`. Its page, its menu entry, its install command and what agents find all come from there.

To change a theme value, edit `registry/sedef/theme.tokens.ts`, then run `pnpm registry:build`.

## What a change needs

- The design language in [AGENTS.md](AGENTS.md). Most of it is tested.
- A new `version` and a line in the `changelog` of the item's rules, whenever somebody who has installed it would notice the change. Before 1.0, a change that breaks code raises the middle number, and `todo` in that line says what people have to change by hand. Raise only the last number for what puts something right.
- `pnpm format:check`, `pnpm lint`, `pnpm typecheck` and `pnpm test` without a finding.
- A pull request about one thing, with a picture for everything that can be seen, in light and in dark.

By sending a change you agree that it is published under the [MIT license](LICENSE), which also lets it be used in Sedef UI Pro. You say that you wrote it, or that you have the right to give it: if your employer owns what you write, ask there first. Do not send code that you copied from a place with another license.
