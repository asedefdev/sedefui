---
name: build
description: Builds or changes a screen with Sedef UI. Use it for any interface work in a project that has Sedef UI, such as a page, a form, a table, a dashboard, settings, or a place where people follow and approve what agents do.
---

# Build a screen with Sedef UI

Sedef UI is source code that is copied into the project. The tools of the `sedef` server know every piece of it.

1. **Search once, by what a person does there.** `search` takes a few English words, such as "approve invoices" or "customer detail page". It answers with five names at most. Ask again only for a part that none of them covers.
2. **Start from a whole screen when one is close.** Their names begin with `screen-`. Install it, put the real data in and take out what nobody asked for. That beats putting twelve parts together.
3. **Read before you use.** `get_item` has the parts, the rules and an example of a piece. Read the ones you will use, and no others. `get_guidelines` has the rules for whole screens. Take the topic you need: layout, density, copy, states or motion.
4. **Install with the command that `get_item` gives.** Never write a piece from memory, and never rebuild by hand what the library has. If a piece is `pro` and the project has no key, tell the person before you choose it, and name the free one that comes closest.
5. **Build for real work.** Show what the screen looks like empty, while it loads and when something fails. Long names, large numbers and a narrow window must fit too. One main action per screen.
6. **Listen to the check.** Every `.tsx` and `.jsx` file you write or edit is checked at once. Run `check` yourself only after you changed files with a shell command. You only hear about what your change brought in. Nothing means it is fine. Fix what it names. When a rule truly does not fit one place, put `{/* sedef-ignore <check>: <reason> */}` above it.

Use the colors, sizes and spacing of the theme, and keep the components in the project as they are. To change how everything looks, change the theme.

## When the project has no Sedef UI yet

It needs React and Tailwind CSS 4. `npx sedefui@latest add button` copies the first piece in, together with the theme. Do this only when the person wants Sedef UI in this project.
