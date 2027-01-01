# Sedef UI for Claude Code

Ask for a screen, and your agent builds it with [Sedef UI](https://sedefui.dev): it finds the right pieces, reads their rules, copies them into your project and hears at once when something breaks a rule.

```bash
claude plugin marketplace add asedefdev/sedefui
claude plugin install sedefui@sedef
```

Open Claude Code in your project and ask for what you need, or start it yourself: `/sedefui:build a page where the finance team approves invoices`.

## What is in it

- **A server with four tools.** `search` names up to five pieces that fit, `get_item` has the rules and examples of one, `get_guidelines` has the rules for whole screens, and `check` looks at your code. If your project already starts the same server, it is used only once.
- **A skill.** It tells your agent how to go from a request to a finished screen.
- **A check on every save.** After your agent writes a `.tsx` or `.jsx` file, it hears what that change broke: a field without a label, a color that is not in the theme, a delete without a question. Mistakes that were there before are left alone. In a project without Sedef UI, nothing is said.

## What it does on your computer

The server and the check are the npm package [`sedefui`](https://www.npmjs.com/package/sedefui), started with `npx`. You need Node.js 20.19 or newer. They read files in your project and change none. Your code is not sent anywhere. npm is asked for the newest version when the server starts.

Everything in Sedef UI can be searched and read for free. To install what is in Pro, your project needs a key: [sedefui.dev/pricing](https://sedefui.dev/pricing).

To take it out again: `claude plugin uninstall sedefui@sedef`.
