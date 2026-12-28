# Changelog

Every component has a version and a changelog of its own, because each one is installed by itself. They are on its page in the docs, in `*.rules.ts` and in the answer of the MCP server. This file is about the project and its npm package, `sedefui`.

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
