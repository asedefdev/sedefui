/** How wide a side fades at most, in pixels. */
const most = 32

/** Scrolls sideways, and fades where there is more to see. It fades in as far as somebody has scrolled, so nothing jumps. Needs watchSides. */
export const sides =
  "overflow-x-auto [mask-image:linear-gradient(to_right,transparent,#000_var(--before,0px),#000_calc(100%-var(--after,0px)),transparent)] [scrollbar-width:none]"

/** For a ref on what has the look of sides: tells it how much there is on each side. It is for what reads from left to right, such as code, and has one child as wide as all of it. */
export function watchSides(one: HTMLElement | null) {
  if (!one) return
  const look = () => {
    const after = one.scrollWidth - one.clientWidth - one.scrollLeft
    one.style.setProperty("--before", `${Math.min(Math.max(one.scrollLeft, 0), most)}px`)
    // Where the browser zooms, a part of a pixel may be left over.
    one.style.setProperty("--after", `${after > 1 ? Math.min(after, most) : 0}px`)
  }
  look()
  const size = new ResizeObserver(look)
  size.observe(one)
  if (one.firstElementChild) size.observe(one.firstElementChild)
  one.addEventListener("scroll", look, { passive: true })
  return () => {
    size.disconnect()
    one.removeEventListener("scroll", look)
  }
}
