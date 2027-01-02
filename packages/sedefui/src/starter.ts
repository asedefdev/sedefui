/** The stylesheets that create-next-app writes: the one since Next.js 15.3, and the one of 15.2. */
export const starters = [
  `@import "tailwindcss";

:root {
  --background: #ffffff;
  --foreground: #171717;
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

@media (prefers-color-scheme: dark) {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
  }
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: Arial, Helvetica, sans-serif;
}`,
  `@import "tailwindcss";

@theme {
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

:root {
  --background: #ffffff;
  --foreground: #171717;
}

@media (prefers-color-scheme: dark) {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
  }
}

body {
  color: var(--foreground);
  background: var(--background);
  font-family: Arial, Helvetica, sans-serif;
}`,
]

const ownImports = /^@import "\.\/sedef[\w-]*\.css";$/gm
const bare = (css: string) => css.replace(ownImports, "").replace(/\s/g, "")

/**
 * Whether nobody has written anything into the stylesheet of a new Next.js project yet. What this command has imported
 * there does not count, so a project that an older version has been in is recognized too.
 */
export const isStarter = (css: string) =>
  starters.some((starter) => bare(starter) === bare(css.replaceAll("\r\n", "\n")))

/** Such a stylesheet without the colors and the font it brings, which would win over the theme. */
export const withoutStarter = (css: string) => `${css.match(/^@import\s[^;]+;/gm)!.join("\n")}\n`
