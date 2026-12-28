# Sedef UI

A library of React components that people install as source code, the shadcn way. Built with Base UI, Tailwind CSS 4 and TypeScript. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the folders, the commands and the steps of a new component.

## Where things come from

- `registry/sedef/ui/<name>.tsx` is the component, `<name>.rules.ts` says when and how to use it, `<name>.test.tsx` tests it in a real browser.
- The rules feed the docs, the registry, the checker and the MCP server. Change them there and run `pnpm registry:build`. Never edit `registry.json`, `packages/rules/data`, `registry/sedef/preview.css` or `examples/viewer/public/r` by hand.
- `tier` in the rules is `free` or `pro`. A free item never imports a pro one. A test looks after that. The source of the pro ones is not in the public repository, only their rules.
- What several components need is in `registry/sedef/lib`. An item names the files it uses under `lib` in its rules.

## The design language

There are three things. A **bed** holds: `bg-bed`. A **plate** lies on it and can be moved or pressed: `bg-plate shadow-raised`. **Light** passes once over what has just changed: `passLight`.

- No borders, outlines or gradients. Surfaces are told apart by their fill and by space.
- Words are ink. Red is only for danger, and amber only for a state that is also said in words.
- Controls are capsules. People are round, agents are tiles.
- Nothing jumps. Every change of look has a transition in the same class string, with `motion-reduce:transition-none`. Sizes stay the same while something changes.
- Numbers that change roll, digit by digit: `RollingNumber`, or `ref={smoothText}` on a text.
- Things are moved by dragging, and by the keyboard as well. A click never shifts what stands around it, and hovering changes no layout.
- An agent never says that something is done when a person still has to look at it.

## Writing a component

- Values come from the theme: `gap-(--space-item)`, `h-(--control-height)`. All five densities, both materials (`solid` and `glass`) and any brand color have to work without a line for them. So there is no `dark:`, no color of its own and no `animate-spin` or the like.
- Every word comes from outside, through `labels` or `children`. The examples are in English, Turkish and Arabic.
- Directions are logical: `ps-2`, `start-0`, `text-start`. What is drawn or dragged turns around in right-to-left as well.
- Icons come from `lib/icons` or `lib/more-icons`.
- Every exported part has one sentence that says what it is. For a part that the rules describe, it is the same sentence.
- Comments say why, in plain words. What the code does can be read in the code.

## Before you finish

```bash
pnpm registry:build
pnpm format
pnpm lint
pnpm typecheck
pnpm test
```

Then look at it, in light and in dark, dense and comfortable, from left to right and from right to left. If anybody who has installed the item would notice the change, raise `version` in its rules and add a line to `changelog`.
