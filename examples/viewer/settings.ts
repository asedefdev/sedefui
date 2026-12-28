import * as React from "react"

/** How the examples are shown. All of it stands in the address, so a link shows what you see. */
export const usual = {
  show: "button",
  view: "example",
  theme: "sedef",
  mode: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  material: "auto",
  density: "standard",
  direction: "ltr",
  language: "en",
}
export type Settings = typeof usual

const read = (): Settings => ({ ...usual, ...Object.fromEntries(new URLSearchParams(location.hash.slice(1))) })

/** Puts the look on the <html> element, where an app puts it as well. */
function dress({ theme, mode, material, density, direction }: Settings) {
  const page = document.documentElement
  page.classList.toggle("dark", mode === "dark")
  page.dir = direction
  for (const [name, value, none] of [
    ["theme", theme, "sedef"],
    ["material", material, "auto"],
    ["density", density, "standard"],
  ] as const)
    if (value === none) delete page.dataset[name]
    else page.dataset[name] = value
}

export function useSettings() {
  const [settings, setSettings] = React.useState(read)
  React.useLayoutEffect(() => dress(settings), [settings])
  React.useEffect(() => {
    const follow = () => setSettings(read())
    addEventListener("hashchange", follow)
    return () => removeEventListener("hashchange", follow)
  }, [])
  const change = (part: Partial<Settings>) => {
    const next = Object.entries({ ...settings, ...part }).filter(
      ([name, value]) => name === "show" || value !== usual[name as keyof Settings],
    )
    location.hash = new URLSearchParams(next).toString()
  }
  return [settings, change] as const
}
