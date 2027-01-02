<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/logo/sedef-ui-logo-dark.svg">
    <img src="brand/logo/sedef-ui-logo-light.svg" alt="Sedef UI" height="48">
  </picture>
</h1>

[![npm](https://img.shields.io/npm/v/sedefui?label=npm&labelColor=4a4a55&color=17171c)](https://www.npmjs.com/package/sedefui) [![CI](https://img.shields.io/github/actions/workflow/status/asedefdev/sedefui/ci.yml?branch=main&label=CI&labelColor=4a4a55)](https://github.com/asedefdev/sedefui/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/npm/l/sedefui?label=license&labelColor=4a4a55&color=17171c)](LICENSE)

**[sedefui.dev](https://sedefui.dev)** · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

React components for screens on which people and agents work together, **built on shadcn and Base UI. You own the components as source code.** Each one ships with rules that say when and how to use it, and the docs, the registry, the checker and the MCP server all read those same rules. People and agents get the same answer everywhere.

```bash
npx sedefui@latest add button
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/pictures/sales-dark.png">
  <img src="brand/pictures/sales-light.png" alt="The sales screen: four numbers, a chart of the year with the chosen weeks on a plate, and revenue by place.">
</picture>

**Status:** before 1.0, so names and props may still change. You can try every component at [sedefui.dev](https://sedefui.dev), and [CONTRIBUTING.md](CONTRIBUTING.md) says how to run the examples from this repository. Every item has a changelog that says so, and what is in your project changes only when you add it again.

## The code is yours

- **It lives in your repository.** `add` copies the source of a component into your project. You read it, review it and change it like any other file of yours.
- **Your app does not depend on us.** There is no Sedef package among your dependencies and no call to a server, and what is free needs no key and no account. What the components stand on is public and well known: React, Tailwind CSS and Base UI.
- **It works behind closed doors.** The source is inside the npm package, so an internal npm mirror is enough. For what is free, the command asks no server besides npm.
- **You decide about updates.** A file that you have changed is never replaced unless you say so.
- **It stays, whatever happens to us.** The license is [MIT](LICENSE): use the code in as many products as you like, sold or free, for as long as you like.

## What you get

- **One design language.** What holds something is a bed, what can be moved or pressed is a plate, and light passes once over whatever has changed. No borders, no gradients, no sudden jumps.
- **Work with agents.** Steps that can be paused, decisions with their reasons, answers with their sources, and fields that say whether a person or an agent wrote them.
- **Rules that a machine can check.** Your coding agent reads them over MCP, and `sedefui check` finds what breaks them.
- **Five densities, two materials, any color.** One function makes a whole theme from the color of your brand, light and dark, with every text readable.
- **Every language.** No component holds a word of its own, and all of them work from right to left.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/pictures/report-dark.png">
  <img src="brand/pictures/report-light.png" alt="A form for a report: the agent suggests a value and says why, and beside it says back in one sentence what it will do.">
</picture>

There are 226 components and 48 whole screens. 123 of the components and seven of the screens are free, under the MIT license, together with the theme, the rules, the checker and the MCP server. The rest belong to Sedef UI Pro. Their rules are here too, so that people and agents know what there is, but their source is not. A free component never needs a pro one.

## Use the components

You need a React 19 project with Tailwind CSS 4. Any setup will do: Vite, Next.js, or one that shadcn has made.

| Package manager | Add components                                    |
| --------------- | ------------------------------------------------- |
| npm             | `npx sedefui@latest add button field dialog`      |
| pnpm            | `pnpm dlx sedefui@latest add button field dialog` |
| yarn            | `yarn dlx sedefui@latest add button field dialog` |
| bun             | `bunx sedefui@latest add button field dialog`     |

Yarn 1 has no `dlx`. Use the line for npm there: whatever the lockfile in your project says is what installs the packages.

The first time, this also brings the theme: a stylesheet called `sedef.css`, imported beside your Tailwind import. What the components need from npm is installed with your own package manager. The files go where your `components.json` or the paths in your `tsconfig.json` say.

```bash
npx sedefui@latest list                  # everything there is
npx sedefui@latest add dialog --dry-run  # what would happen, without doing it
npx sedefui@latest add dialog --overwrite # take the newest dialog, also where you have changed it
```

`--overwrite` replaces only what you name. If the dialog needs another part that is different in your project, such as the button, that one stays as it is, and the command says how to take ours. Your colors stay too, unless you name `theme`.

To give a whole team the same version, install the command into the project. Then `npx sedefui` runs that one, and it stays out of your build:

```bash
npm install --save-dev sedefui   # or: pnpm add -D, yarn add -D, bun add -d
```

A new Next.js project comes with colors and a font of its own, which would win over the theme. As long as nobody has touched that stylesheet, `add` takes them out and says so. It leaves a stylesheet that you have changed, or one that shadcn has made, as it is, and tells you which values win. `npx sedefui@latest add theme --overwrite` then takes those out.

Two components bring a package of their own: `data-table` installs TanStack Table, and `editor` installs ProseMirror. No other component does.

A whole screen comes with its components and with sample data in English, Turkish and Arabic, and is installed into `components/screens`:

```bash
npx sedefui@latest add screen-sales
```

Set `data-density` on the `html` element or on any container: `dense`, `compact`, `cozy`, `standard` (the default) or `comfortable`. Rows are 24, 28, 34, 44 and 56 pixels high.

Dress the components in your own colors with one function. It works out light and dark, keeps every text readable and tells you what it changed:

```ts
import { defineTheme, themeCss } from "@/lib/define-theme"

const theme = defineTheme({ brand: "#1d5fae", tint: 0.24, corner: 0.5, material: "solid" })
const css = themeCss("north", theme) // applies where data-theme="north"
```

With `material: "glass"`, or `data-material="glass"` on a container, menus, dialogs, toasts and the bars that content passes under are real glass: what lies behind them keeps its color, comes through soft and folds over at the rim. Panels pour out of the button that opens them, light spreads where the glass is pressed, and a switch turns to glass while it is held. Safari and Firefox cannot bend it, so there the glass is frosted. Text on it stays readable over anything, from black to white. For a floating surface of your own, use the class `floating` and `ref={glass}` from `lib/glass.ts`. `pin` keeps a color exactly as it is. Ready themes install like components: `theme-corporate`, `theme-finance`, `theme-atelier`, `theme-glass` and `theme-high-contrast`.

You can still set single variables: colors, `--corner`, the gaps `--space-inset`, `--space-stack` and `--space-section`, and the icons with `--icon-size` and `--icon-stroke`. To use another icon set, export the same names from `lib/icons.tsx`.

The class `agent-mark` draws a bar in your brand color beside anything that an agent changed and no person has looked at yet. Use it for nothing else, and say it in words too.

Put one `<Toaster>` in the root layout if you use `toast`. For right-to-left languages, set `dir="rtl"` on the `html` element and wrap the app in `DirectionProvider` from `@base-ui/react/direction-provider`, so that the arrow keys follow the layout.

## Check your screens

```bash
npx sedefui@latest check src
```

It reports raw colors and sizes, raw HTML controls, unnamed icon buttons, controls without labels, dialogs without titles, competing primary actions, destructive actions without a confirmation, disabled buttons that do not say why, and agent work that hides its source, its changes or whether it can be undone. Layout classes such as `grid-cols-[1fr_auto]` are fine. It exits with 1 when there is an error. Add `--json` for tools.

To accept one finding, give a reason on the line before it, or before the opening tag it is in:

```tsx
<form>
  {/* sedef-ignore no-raw-element: the payment widget needs a native button */}
  <button id="pay" />
</form>
```

The checker recognizes components by import path: a file such as `@/components/ui/button`, or a folder called `ui`. It cannot see components that you re-export from anywhere else.

These checks catch common mistakes. They do not prove that a screen is accessible.

## Connect an agent

**Claude Code** has a [plugin](plugin/README.md). It brings the server below, tells your agent how to go from a request to a finished screen, and checks every screen the moment it is written:

```bash
claude plugin marketplace add asedefdev/sedefui
claude plugin install sedefui@sedef
```

**Every other agent** speaks MCP. Add the server to its configuration. It reads only files inside one folder: the one you pass as its argument, or else the one it is started in. It never writes files or uses the network.

```json
{ "mcpServers": { "sedef": { "command": "npx", "args": ["-y", "sedefui@latest", "mcp"] } } }
```

It offers four tools: `search`, `get_item`, `get_guidelines` and `check`. `search` answers with five names at most, each with one sentence that says why, so your agent does not read through the whole catalog.

An agent without MCP can use the same things as commands:

```bash
npx sedefui@latest search "approve invoices"
npx sedefui@latest show dialog
npx sedefui@latest guide
```

`guide` adds a few lines to `AGENTS.md` that tell every agent in the project how to find and use what is here. Where there is a `CLAUDE.md` that does not bring `AGENTS.md` in, it gets them too. What you have written in these files stays as it is, and running it again only brings those lines up to date. The first `add` in a project asks whether you want them.

## Work on Sedef

[CONTRIBUTING.md](CONTRIBUTING.md) says how to run it, how to add a component and what a change needs. [AGENTS.md](AGENTS.md) holds the same for coding agents, with the rules of the design language. Please report a security problem as [SECURITY.md](SECURITY.md) says, and not in an issue.

## License

The code here is under the [MIT license](LICENSE), and so is what `add` copies into your project. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) lists the work of others that it stands on.

The license covers the code, not the name. "Sedef", "Sedef UI" and the logo are ours: say that your product is made with Sedef UI, but do not call your own product or your changed version by that name.
