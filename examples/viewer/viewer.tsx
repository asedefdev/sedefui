import { DirectionProvider } from "@base-ui/react/direction-provider"
import { loadCatalog, screens } from "@sedef/rules"
import * as React from "react"
import { sampleThemes } from "@/registry/sedef/themes"
import { densities } from "@/registry/sedef/theme.tokens"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/sedef/ui/select"
import { Toaster } from "@/registry/sedef/ui/toast"
import { FormScreen } from "../form-screen"
import { examples } from "../index"
import type { Language } from "../language"
import { SalesScreen } from "../sales-screen"
import { states } from "../states"
import { type Settings, useSettings } from "./settings"

const whole: Record<string, React.ComponentType<{ language: Language }>> = { report: FormScreen, sales: SalesScreen }
const items = [
  ...loadCatalog().filter(({ name }) => name in examples),
  ...screens.filter(({ name }) => name in whole).map((screen) => ({ ...screen, group: "Screens" })),
]
const groups = [...new Set(items.map(({ group }) => group))]

const upper = (word: string) => word[0]!.toUpperCase() + word.slice(1)
const looks = [
  { value: "sedef", label: "Sedef" },
  ...sampleThemes.map(({ name, title }) => ({ value: name, label: title })),
]
const sizes = densities.map((density) => ({ value: density, label: upper(density) }))

/** Every free component at work, with a switch for all that a change has to survive. */
export function Viewer() {
  const [settings, change] = useSettings()
  const item = items.find(({ name }) => name === settings.show) ?? items[0]!
  const Screen = whole[item.name]
  const Example = examples[item.name]!
  const States = states[item.name]
  const view = States ? settings.view : "example"
  const main = React.useRef<HTMLElement>(null)
  React.useEffect(() => {
    main.current?.scrollTo(0, 0)
  }, [item.name])

  const one = <Name extends keyof Settings>(name: Name, label: string, options: Record<string, string>) => (
    <SegmentedControl
      aria-label={label}
      value={settings[name]}
      onValueChange={(value) => change({ [name]: value as string })}
    >
      {Object.entries(options).map(([value, text]) => (
        <SegmentedControlItem key={value} value={value}>
          {text}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  )
  const list = (
    name: keyof Settings,
    label: string,
    options: { value: string; label: string }[],
    className: string,
  ) => (
    <div className={className}>
      <Select items={options} value={settings[name]} onValueChange={(value) => change({ [name]: value as string })}>
        <SelectTrigger aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )

  return (
    <DirectionProvider direction={settings.direction as "ltr" | "rtl"}>
      <div className="flex h-dvh gap-2 p-2">
        <nav
          aria-label="Components"
          data-density="cozy"
          className="flex w-56 shrink-0 flex-col gap-6 overflow-y-auto rounded-3xl bg-bed px-2 py-5 text-sm max-md:hidden"
        >
          <a href="#show=button" className="px-3 text-lg font-semibold tracking-tight">
            Sedef UI
          </a>
          {groups.map((group) => (
            <div key={group} className="flex flex-col">
              <h2 className="px-3 pb-1.5 text-xs text-muted-foreground">{group}</h2>
              {items
                .filter((one) => one.group === group)
                .map(({ name, title }) => (
                  <button
                    key={name}
                    type="button"
                    aria-current={name === item.name ? "page" : undefined}
                    onClick={() => change({ show: name })}
                    className="h-8 shrink-0 rounded-xl px-3 text-start transition-[background-color,box-shadow] duration-200 outline-hidden hover:bg-bed-hover focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current]:bg-plate aria-[current]:font-medium aria-[current]:shadow-raised motion-reduce:transition-none"
                  >
                    {title}
                  </button>
                ))}
            </div>
          ))}
        </nav>

        <main ref={main} className="flex min-w-0 flex-1 flex-col gap-8 overflow-y-auto px-4 py-6 sm:px-8">
          <header className="flex flex-col gap-6">
            {list(
              "show",
              "Component",
              items.map(({ name, title }) => ({ value: name, label: title })),
              "md:hidden",
            )}
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">{item.title}</h1>
              <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">
                <bdi>{item.summary}</bdi>
              </p>
            </div>
            <div data-density="cozy" className="flex flex-wrap items-center gap-2 text-sm">
              {States && one("view", "What is shown", { example: "Example", states: "States", long: "Long text" })}
              {Screen && one("language", "Language", { en: "English", tr: "Türkçe", ar: "العربية" })}
              {list("theme", "Theme", looks, "w-40")}
              {list("density", "Density", sizes, "w-40")}
              {one("mode", "Light or dark", { light: "Light", dark: "Dark" })}
              {one("material", "Material", { auto: "Auto", solid: "Solid", glass: "Glass" })}
              {one("direction", "Direction", { ltr: "LTR", rtl: "RTL" })}
            </div>
          </header>

          <section key={`${item.name} ${view}`} aria-label={item.title} className="flex flex-1 flex-col pb-10">
            {Screen ? (
              <div className="h-216">
                <Screen key={settings.language} language={settings.language as Language} />
              </div>
            ) : view === "example" ? (
              <div className="flex min-h-120 flex-1 items-center justify-center">
                <Example />
              </div>
            ) : (
              States && <States long={view === "long"} />
            )}
          </section>
        </main>
      </div>
      <Toaster label="Notifications" closeLabel="Close" />
    </DirectionProvider>
  )
}
