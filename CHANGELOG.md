# Changelog

Every component has a version and a changelog of its own, because each one is installed by itself. They are on its page in the docs, in `*.rules.ts` and in the answer of the MCP server. This file is about the project and its npm package, `sedefui`.

## 0.5.8

- Every whole screen now says when to start from it, and what to take instead when it only looks alike. Coding agents read this before they choose, in `get_item`, in `show` and in the answers of the search.
- The search finds the right screen more often when you describe the work in your own words.

## 0.5.7

- In a new Next.js project, `add` takes the colors and the font that Next.js puts into `globals.css` out of it. They used to win over the theme: everything was set in Arial, and on a computer in dark mode the buttons were nearly black on black. A stylesheet that you have changed stays as it is.
- `add theme --overwrite` now takes out everything that wins over the theme. It used to leave the colors for dark mode and the font of `body` behind.
- The commands that `add` suggests start with `npx`, so you can run them as they are.

If you have added Sedef UI to a new Next.js project before, run `npx sedefui@latest add theme` there once.

## 0.5.6

- New: a plugin for Claude Code. It brings the MCP server, tells your agent how to go from a request to a finished screen, and checks every `.tsx` and `.jsx` file the moment it is written. Your agent only hears about what its own change broke, and nothing at all in a project without Sedef UI. [plugin/README.md](plugin/README.md) says how to install it.
- `check` no longer finds fault with a plain `<button>` in the `recordLink` of a `data-table`. That is how a row opens something that has no address of its own.
- The setup for other agents now asks for `sedefui@latest`. Without it, `npx` could go on starting an old version that was still on your computer. If you have set it up before, add `@latest` in your configuration.

## 0.5.5

- `search` in the MCP server gives five answers at most, the best first, each with one sentence that says why. A whole screen comes first when it fits what you build. An answer used to take up to 11,000 tokens, and now it takes about a hundred.
- It also understands far more of the names that people use, such as "login page", "accounts payable" or "navbar".
- New: `sedefui search` and `sedefui show` answer the same questions in the terminal, for agents without MCP.
- New: `sedefui guide` adds a few lines to `AGENTS.md`, and to `CLAUDE.md` where it is needed, so that coding agents know how to find and use what is here. The first `add` in a project asks about it. What you have written there stays as it is.
- The Turkish screens say "ajan" and "e-posta" throughout.
- A folded `decision-card` no longer breaks a word before its last letter when the text is twice as large on a phone.

## 0.5.4

- Words stay readable when somebody has set larger text on their phone. We went through every component with text a third larger, and in more than 20 of them names had shrunk to a letter or two. What does not fit beside them goes below now. With normal text they look as before.
- In a `segmented-control`, the room beside a name gives way before the name is cut.
- With text twice as large, a folded `decision-card` still says what was decided, and the names in `usage` can be read.
- Our tests now look for lost words too.

## 0.5.3

- A `button` with words that are wider than their place now goes on in a second line and grows with them. Before, it reached past the edge of a phone when text was much larger. With one line it looks as it did. To set its height yourself, use `--height`.
- Every component and every screen was looked at on a phone with text twice as large, and about 60 components keep their buttons on the screen now. Our tests look at all of them that way from now on.
- In `prompt-area`, Enter starts a new line on a phone, because its keyboard has no Shift and Enter. The button sends.

## 0.5.2

- `add <name> --overwrite` now replaces only what you name. It used to replace everything that part needs as well, and it took your own colors out of your stylesheet. What is different in your project is listed, with the command that takes ours.
- A project that got the theme through the `shadcn` command keeps it where it is. `add` no longer puts a second one beside it.

## 0.5.1

- A line of code that is too long for its box fades at the edge where it goes on, in `code-view` and `rich-text`. Before, it was cut off there, and in a grid it could make its column wider than the page.

## 0.5.0

- There are now 226 components, the theme, five ready themes and 48 whole screens. 123 of the components and seven of the screens are free.
- New in Pro: `digest`, the report of an agent in a conversation. What needs the person has a box and up to two actions, and what is only good to know stands quietly below.
- `decision-card` keeps its buttons inside the card when text is much larger, also on a phone.
- A page with `page-header` no longer jumps when it opens further down, and `strip` counts both of two quick presses.

## 0.4.0

- Every Pro component now comes with a working example, if you want it. Put `example-` in front of its name: `npx sedefui add example-board` copies the component, everything it needs, and an example with sample data that you replace with your own. Agents learn this command from `get_item`.
- `rich-text`, `line-items` and nine Pro components did not build in a new Next.js project, because its TypeScript settings ask for ES2017. Now they do, and our tests build everything we ship with those settings.
- `theme` takes `ink`, the color of your text, and the surfaces and charts follow it. If the theme, density or material changes while a menu is open, the menu changes with it.
- `account-menu` can offer a choice of colors, and `app-frame` can stand on the light of its theme. Both now work without the parts you don't need, such as workspaces, agents or the panel.
- `copy-value` can always show its copy mark, which helps with commands and keys.
- `code-view` can be scrolled with the keyboard in every browser, also where lines can't be marked.
- `one-time-code` is as wide as the fields around it, and its plate no longer sits off center.
- `textarea` starts as tall as `rows` says.

## 0.3.1

- `npx sedefui add` also copies what belongs to Sedef UI Pro, for a key: `SEDEF_KEY` in `.env.local` or in the environment. What is free comes out of the package as before, without a key and without a call to a server.
- For agents: `get_item` says whether a project has the key that a Pro item needs, and never which.
- A long list no longer makes the area around it scroll as well. It happened where something in it is only for screen readers, in `popover` and `export` for example. Our tests now look for it in every component.
- `copy-value`, `item-list` and `picture-cards` can do more, and what is new stands on their pages.
- Buttons and short times keep the room for a finger around them. `unfold` closes the gap beside it, too.
- A button that a server component gives to a trigger keeps its words.

## 0.3.0

- There are now 225 components, the theme, five ready themes and 48 whole screens. 123 of the components and seven of the screens are free.
- For agents: runs that can be stopped, answers with their sources, plans, tests, budgets, memory, rights, and decisions that fold into one line.
- For data: grids for hundreds of thousands of rows, a pivot, trees, spreads, flows, and views that can be saved and shared.
- For work: forms with sections, imports, merges, approvals, steps, calendars, work plans and settings.
- For numbers: parts of a whole over time, what went together with what, plans against what happened, and a sentence whose numbers can be pulled.
- For money: lines of an invoice, price steps, one amount in several places, balances, who owes what, what can be paid today, and an income statement that opens down to the invoice.
- For agents at work: what they did while you were away, which model is enough, what they have in their hands, tests that show what a new sentence made worse, and one bar that stops them all.
- For planning: shifts, load, hours, days of a year, and goals that say whether they will be reached.
- For systems: a query with what it would read, a live log, deliveries that failed, where a number comes from, and how long a service was down.
- For places and paper: a map of a warehouse, scanning, a tour, a signature, pages that can be sorted, and a sheet that looks on paper as it does on the screen.
- For decisions: offers side by side, votes, risks, an organization, links between records, and a talk whose decisions are written down.
- Amounts are read in one way everywhere, also with the minus at the end or in brackets.
- For phones: `tab-bar`, `prompt-area` in one line, and `conversation` for two people.
- For the builder of a page: `page-preview` shows the live page beside the draft, `before-after` compares two pictures, and `picture-cards` lists what was made.
- `prompt-area` takes a photo, offers ideas, and carries an answer or a list of what will be published. `stepper` shows long work with its time and its log. `code-view` shows what git says has changed.
- `ranking`, `unfold`, and a line of `notice` whose room is kept.
- What is written on a button is also what a person can say to press it, in months, weekdays and copied values too. Our tests now ask for that.
- More icons, among them a cart, a key, a shield, a wallet and a terminal.
- A screen brings everything that its helpers need.
- `sedefui check` finds 17 kinds of mistakes, and knows that the title of a `Setting` names its control.

## 0.2.0

- `editor` and `suggestions` are free. The editor takes and gives Markdown and HTML, understands what is pasted from other programs, and shows and changes the source of a text.
- `decision-card` and `field` make the chosen answer stand out.
- `theme` shows the brand in the grays more clearly. The ready themes look as before.

## 0.1.0

The first public version.

- `npx sedefui add` copies components, screens and themes into a project, with the package manager that it uses.
- 83 components, the theme, five ready themes and eight whole screens, each of them `free` or `pro`.
- `sedefui check` finds 16 kinds of mistakes, each with a way to fix it.
- The MCP server answers `search`, `get_item`, `get_guidelines` and `check`.
