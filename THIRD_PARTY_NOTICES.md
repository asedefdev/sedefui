# Third-party notices

Sedef UI is under the [MIT license](LICENSE). It stands on the work of others, and every license below lets you use it in closed and in commercial products.

## Inside our code

Many components grew out of those of shadcn/ui, and the names of their parts still show it. Its license asks that this notice stays with the code:

```text
MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Installed next to it

These come from npm as packages of their own, with their own license files. Which of them your project gets depends on what you add. The last five are only for the `sedefui` command and never become part of your app.

| Package                           | License    | What it does                                       |
| --------------------------------- | ---------- | -------------------------------------------------- |
| `@base-ui/react`                  | MIT        | Behavior and accessibility of the components       |
| `@fontsource-variable/geist`      | OFL-1.1    | The typeface Geist                                 |
| `@fontsource-variable/geist-mono` | OFL-1.1    | The typeface Geist Mono                            |
| `@tanstack/react-table`           | MIT        | The table behind `data-table`                      |
| `class-variance-authority`        | Apache-2.0 | Variants of a component                            |
| `cn`                              | MIT        | Joins class names                                  |
| `prosemirror-commands`            | MIT        | What the keys do in `editor`                       |
| `prosemirror-history`             | MIT        | Undo in `editor`                                   |
| `prosemirror-inputrules`          | MIT        | Markdown while somebody types in `editor`          |
| `prosemirror-keymap`              | MIT        | The keys of `editor`                               |
| `prosemirror-model`               | MIT        | The text behind `editor`                           |
| `prosemirror-schema-list`         | MIT        | Lists in `editor`                                  |
| `prosemirror-state`               | MIT        | The state of `editor`                              |
| `prosemirror-transform`           | MIT        | Changes of a text in `editor`                      |
| `prosemirror-view`                | MIT        | Shows the text of `editor` and takes what is typed |
| `react-day-picker`                | MIT        | The calendar behind `calendar` and `date-picker`   |
| `tw-animate-css`                  | MIT        | Animations for Tailwind CSS                        |
| `@modelcontextprotocol/sdk`       | MIT        | The protocol of `sedefui mcp`                      |
| `oxc-parser`                      | MIT        | Reads code for `sedefui check`                     |
| `oxc-walker`                      | MIT        | Goes through that code                             |
| `tinyglobby`                      | MIT        | Finds the files to check                           |
| `zod`                             | MIT        | Checks what an agent asks                          |

The typefaces are under the SIL Open Font License: use them in any product, but do not sell them by themselves.

React and Tailwind CSS, which your project already has, are under the MIT license.
