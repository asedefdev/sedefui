import { defineTheme, type ThemeInput } from "./lib/define-theme"

/** A ready theme, with when to use it. */
export interface SampleTheme {
  name: string
  title: string
  summary: string
  useWhen: string
  input: ThemeInput
}

/** Ready to install, and a start for your own. The default theme is Sedef and needs no name. */
export const sampleThemes: SampleTheme[] = [
  {
    name: "corporate",
    title: "Corporate",
    summary: "A calm blue, grays with a hint of it, and small corners. Solid.",
    useWhen: "An institution with a blue of its own, and screens that people use all day.",
    input: { brand: "#1d5fae", tint: 0.24, corner: 0.5, material: "solid" },
  },
  {
    name: "finance",
    title: "Finance",
    summary: "Deep green on quiet grays, with almost square corners. Solid.",
    useWhen: "Banks, accounting and back offices, where tables fill the screen.",
    input: { brand: "#0b6b50", tint: 0.18, corner: 0.3, material: "solid" },
  },
  {
    name: "atelier",
    title: "Atelier",
    summary: "Burnt orange, warm grays and capsules, with glass above the page.",
    useWhen: "Shops, studios and products for individuals.",
    input: { brand: "#b4532a", tint: 0.36, corner: 1, material: "glass" },
  },
  {
    name: "glass",
    title: "Glass",
    summary: "Ink on cool grays. Menus, dialogs and toasts are glass.",
    useWhen: "Apps for individuals that show little at a time.",
    input: { tint: 0.24, hue: 255, corner: 1, material: "glass" },
  },
  {
    name: "high-contrast",
    title: "High contrast",
    summary: "Black, white and an edge around every field.",
    useWhen: "People with low vision, and rooms with bad light. Offer it next to your own theme.",
    input: { tint: 0, corner: 0.6, contrast: "more", material: "solid" },
  },
]

/** The finished colors of a ready theme. */
export const themeOf = (name: string) => defineTheme(sampleThemes.find((one) => one.name === name)!.input)
