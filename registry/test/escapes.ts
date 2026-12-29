const scrolls = (element: Element) => {
  const { overflowX, overflowY } = getComputedStyle(element)
  return [overflowX, overflowY].some((value) => value === "auto" || value === "scroll")
}
const nameOf = (element: Element) =>
  element.closest("[data-slot]")?.getAttribute("data-slot") ?? element.tagName.toLowerCase()

/**
 * What stands absolute in an area that scrolls, but hangs on something around that area. The area does not clip it, so in a long
 * list it reaches far below and makes everything around scroll as well. Words for screen readers do it most easily, unseen.
 */
export function escapes(root: ParentNode = document): string[] {
  const found = new Set<string>()
  for (const element of root.querySelectorAll<HTMLElement>("body *")) {
    if (!(element instanceof HTMLElement) || getComputedStyle(element).position !== "absolute") continue
    const holder = element.offsetParent
    if (!holder) continue
    let area = element.parentElement
    while (area && area !== holder && !scrolls(area)) area = area.parentElement
    if (area && area !== holder && area !== document.body && area !== document.documentElement)
      found.add(
        `${nameOf(element)} "${element.textContent?.trim().slice(0, 30)}" leaves ${nameOf(area)} (${area.className.slice(0, 60)})`,
      )
  }
  return [...found]
}
