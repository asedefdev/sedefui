import { glass } from "./glass"
import { still } from "./motion"

/** What a panel was opened from. Some panels name their trigger only later, and a dialog may have none. Then it is what the person just used. */
function openerOf(panel: HTMLElement) {
  const names = [...panel.querySelectorAll("[id]")].map(
    ({ id }) => `[aria-controls~="${CSS.escape(id)}"], [aria-describedby~="${CSS.escape(id)}"]`,
  )
  const triggers = names.length > 0 ? [...document.querySelectorAll(names.join())] : []
  return triggers.find((one) => !panel.contains(one)) ?? document.activeElement
}

/** What floating surfaces are made of around an element, whoever said so: a data-material, or a theme. */
export const materialAt = (element: Element) =>
  getComputedStyle(element).getPropertyValue("--on-glass").trim() === "1" ? "glass" : "solid"

const lerp = (from: number, to: number, part: number) => from + (to - from) * part
/**
 * In glass, a panel does not fade in. It pours out of what was used to open it, like a drop: first narrow and round, then a little too large, then still. Its content is blurred on the way.
 * It goes back the same way. Returns what stops it.
 */
function pour(surface: HTMLElement, opener: () => Element | null) {
  let running: Animation[] = []
  let frame = 0
  const stop = () => {
    cancelAnimationFrame(frame)
    for (const one of running) one.cancel()
    running = []
  }
  const play = (isOpening: boolean) => {
    stop()
    const from = opener()?.getBoundingClientRect()
    const to = surface.getBoundingClientRect()
    if (!from || from.width === 0 || to.width === 0 || to.height === 0) return
    const [wide, high] = [Math.min(1, from.width / to.width), Math.min(1, from.height / to.height)]
    const { borderTopLeftRadius: corner } = getComputedStyle(surface)
    /** Between the size of the opener at its place, 0, and that of the panel at its own, 1. A drop is taller than wide, and pointed where it hangs. */
    const at = (place: number, x: number, y: number, more: Keyframe = {}): Keyframe => {
      const [scaleX, scaleY] = [lerp(wide, 1, x), lerp(high, 1, y)]
      const [centerX, centerY] = [
        lerp(from.left + from.width / 2, to.left + to.width / 2, place),
        lerp(from.top + from.height / 2, to.top + to.height / 2, place),
      ]
      return {
        transformOrigin: "0 0",
        transform: `translate(${centerX - (to.width * scaleX) / 2 - to.left}px, ${centerY - (to.height * scaleY) / 2 - to.top}px) scale(${scaleX}, ${scaleY})`,
        borderRadius: corner,
        ...more,
      }
    }
    const isBelow = to.top + to.height / 2 >= from.top + from.height / 2
    const drop = isBelow ? "45% 45% 50% 50% / 70% 70% 30% 30%" : "50% 50% 45% 45% / 30% 30% 70% 70%"
    // The light on the rim is drawn for the corners at rest, so a drop goes without it.
    const [round, hanging] = [
      { borderRadius: "50%", borderImageSource: "none" },
      { borderRadius: drop, borderImageSource: "none" },
    ]
    const frames = isOpening
      ? [
          at(0, 0, 0, { opacity: 0, ...round }),
          at(0.45, 0.35, 0.55, { offset: 0.22, opacity: 1, ...hanging }),
          at(1, 1.025, 1.035, { offset: 0.58 }),
          at(1, 0.994, 0.992, { offset: 0.8 }),
          at(1, 1, 1),
        ]
      : [
          at(1, 1, 1, { opacity: 1 }),
          at(0.5, 0.4, 0.55, { offset: 0.6, opacity: 1, ...hanging }),
          at(0.1, 0.05, 0.05, { opacity: 0, ...round }),
        ]
    const duration = isOpening ? 420 : 200
    running = [
      surface.animate(frames, {
        id: "pour",
        duration,
        easing: isOpening ? "cubic-bezier(0.25, 0.6, 0.35, 1)" : "ease-in",
        fill: isOpening ? "none" : "forwards",
      }),
    ]
    const [blurred, clear] = [
      { filter: "blur(8px)", opacity: 0 },
      { filter: "blur(0)", opacity: 1 },
    ]
    for (const child of surface.children)
      running.push(
        child.animate(
          isOpening
            ? [blurred, { ...blurred, offset: 0.15 }, { ...clear, offset: 0.7 }]
            : [clear, { ...blurred, offset: 0.7 }, blurred],
          { duration, easing: "ease-out" },
        ),
      )
  }
  // Its place is known by the next frame, which comes before anything is painted.
  const open = () => {
    stop()
    frame = requestAnimationFrame(() => play(true))
  }
  if (surface.hasAttribute("data-open")) open()
  const changes = new MutationObserver((list) => {
    // Whichever of the two is there now came last.
    if (surface.hasAttribute("data-closed")) play(false)
    else if (list.some(({ attributeName }) => attributeName === "data-open")) open()
  })
  changes.observe(surface, { attributeFilter: ["data-open", "data-closed"] })
  return () => {
    changes.disconnect()
    stop()
  }
}

const near = (distance: number) => `${Math.round(Math.max(-56, Math.min(56, distance * 0.25)))}px`
/** A window comes a short way from what opened it, without flying across the page. Its classes play the movement; this only says from where. */
function comeFrom(surface: HTMLElement, opener: Element | null) {
  const from = opener?.getBoundingClientRect()
  if (!from || from.width === 0 || opener === document.body) return
  const to = surface.getBoundingClientRect()
  surface.style.setProperty("--tw-enter-translate-x", near(from.left + from.width / 2 - to.left - to.width / 2))
  surface.style.setProperty("--tw-enter-translate-y", near(from.top + from.height / 2 - to.top - to.height / 2))
}

/**
 * A ref for what opens above the page. It stands at the end of the document, outside the part of the screen it belongs to,
 * so it takes the data-density, data-theme and data-material of what it was opened from, also when they change while it is open. One on the content itself comes first.
 */
export function followOpener(panel: HTMLElement | null) {
  if (!panel) return
  const wear = (look: "density" | "theme" | "material", value: string | undefined) => {
    if (panel.dataset[look] === value) return
    if (value === undefined) delete panel.dataset[look]
    else panel.dataset[look] = value
  }
  let opener: Element | null
  const dress = () => {
    for (const look of ["density", "theme"] as const) {
      const around = opener?.closest<HTMLElement>(`[data-${look}]`)
      wear(look, around === document.documentElement ? undefined : around?.dataset[look])
    }
    wear(
      "material",
      opener?.closest("[data-material]:not(:root), [data-theme]:not(:root)") ? materialAt(opener) : undefined,
    )
  }
  const follow = () => {
    opener = openerOf(panel)
    dress()
    for (const one of panel.querySelectorAll<HTMLElement>("[data-arrives]")) comeFrom(one, opener)
  }
  follow()
  // Some stay in the document while they are closed.
  const opening = new MutationObserver(() => {
    if (panel.hasAttribute("data-open")) follow()
  })
  opening.observe(panel, { attributeFilter: ["data-open"] })
  // A choice in the panel itself may change how the part around its opener looks. On its way out it keeps its size.
  const dressing = new MutationObserver(() => {
    if (opener?.isConnected && !panel.hasAttribute("data-closed")) dress()
  })
  dressing.observe(document.documentElement, {
    subtree: true,
    attributeFilter: ["data-density", "data-theme", "data-material"],
  })
  const surfaces = [...panel.querySelectorAll<HTMLElement>(".floating")]
  const ends = surfaces.map(glass)
  // Whatever asks for it, and is glass. In solid it opens as its classes say.
  for (const surface of surfaces)
    if (surface.classList.contains("pour") && !still() && materialAt(surface) === "glass") {
      surface.dataset.pouring = ""
      ends.push(pour(surface, () => openerOf(panel)))
    }
  return () => {
    opening.disconnect()
    dressing.disconnect()
    for (const end of ends) end?.()
  }
}
