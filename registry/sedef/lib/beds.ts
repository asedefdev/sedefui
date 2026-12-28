/** Something that floats comes up where it is needed, and glides only while it is in sight. Its classes are floats. */
export function float(element: HTMLElement, isOn: boolean, place?: Record<string, string>) {
  if (isOn && place) {
    if (!element.hasAttribute("data-on")) element.style.transitionProperty = "none"
    Object.assign(element.style, place)
    void element.offsetWidth
    element.style.transitionProperty = ""
  }
  element.toggleAttribute("data-on", isOn)
  element.inert = !isOn
}
/** For what glides to its place and fades in there. */
export const floats =
  "opacity-0 transition-[left,top,width,height,opacity,scale] duration-200 ease-out data-on:opacity-100 motion-reduce:transition-none"

/** Boxes are measured on the screen. Inside something that is drawn smaller, places are not. */
export const scaleOf = (element: HTMLElement) => element.getBoundingClientRect().width / element.offsetWidth || 1

/** The boxes of some words as one box for each line, placed in the element host. */
export function linesOf(boxes: Iterable<DOMRect>, height: number, host: HTMLElement) {
  const [origin, scale] = [host.getBoundingClientRect(), scaleOf(host)]
  const lines: { left: number; right: number; middle: number }[] = []
  for (const one of boxes) {
    if (one.width === 0) continue
    const middle = one.top + one.height / 2
    const line = lines.find((line) => Math.abs(line.middle - middle) < (height * scale) / 3)
    if (line) Object.assign(line, { left: Math.min(line.left, one.left), right: Math.max(line.right, one.right) })
    else lines.push({ left: one.left, right: one.right, middle })
  }
  return lines
    .sort((a, b) => a.middle - b.middle)
    .map((one) => ({
      left: `${(one.left - origin.left) / scale - 5}px`,
      top: `${(one.middle - origin.top) / scale - height / 2 + 1}px`,
      width: `${(one.right - one.left) / scale + 10}px`,
      height: `${height - 2}px`,
    }))
}

/** Lays one bed under each line, in an element that holds only beds. Beds that are left over fade away. */
export function layBeds(host: HTMLElement, lines: Record<string, string>[], className: string) {
  while (host.children.length < lines.length) host.append(document.createElement("span"))
  return ([...host.children] as HTMLElement[]).filter((bed, index) => {
    bed.className = className
    float(bed, index < lines.length, lines[index])
    return index < lines.length
  })
}
