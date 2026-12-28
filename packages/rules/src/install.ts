/** How each package manager runs a package without installing it. */
export const runners = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx" } as const
/** The ones whose command we show. */
export type PackageManager = keyof typeof runners

/** The command that copies an item into a project. */
export const installCommand = (name: string, manager: PackageManager = "npm") =>
  `${runners[manager]} sedefui@latest add ${name}`
