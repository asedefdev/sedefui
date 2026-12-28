import { quick, still } from "./motion"

const glide = "cubic-bezier(0.2, 0.8, 0.2, 1)"

interface Lift {
  /** The scrolling element, the positioned one inside it, and an empty layer in that one. */
  pane: HTMLElement
  box: HTMLElement
  layer: HTMLElement
  blocks: () => HTMLElement[]
  index: number
  /** The looks of the plate that a held block lies on. */
  className: string
  /** Puts the block at its new place in the text, and gives its new element. tops is where each block is seen now. */
  onDrop: (target: number, tops: number[]) => HTMLElement | undefined
  onEnd: (index: number) => void
}

/** Starts at a press on the handle of a block. The block follows the pointer exactly, the others make room, and it lands from where it was let go. Escape puts it back. */
export function liftBlock(
  event: React.PointerEvent<HTMLElement>,
  { pane, box, layer, blocks, index, className, onDrop, onEnd }: Lift,
) {
  const [all, handle] = [blocks(), event.currentTarget]
  const block = all[index]
  if (!block) return
  handle.setPointerCapture(event.pointerId)
  box.toggleAttribute("data-lifted", true)
  const top = () => box.getBoundingClientRect().top
  const places = all.map((one) => ({ top: one.getBoundingClientRect().top - top(), height: one.offsetHeight }))
  const own = places[index]!
  const room = places[index + 1] ? places[index + 1]!.top - own.top : own.height + 12
  const offset = event.clientY - top() - own.top
  const plate = document.createElement("div")
  plate.className = className
  Object.assign(plate.style, {
    position: "absolute",
    left: `${block.getBoundingClientRect().left - box.getBoundingClientRect().left - 12}px`,
    width: `${block.offsetWidth + 24}px`,
    padding: "6px 12px",
    top: "-6px",
  })
  plate.append(block.cloneNode(true))
  layer.append(plate)
  const looks = () => {
    const { backgroundColor, boxShadow } = getComputedStyle(plate)
    return { backgroundColor, boxShadow }
  }
  const hidden = block.animate({ opacity: [0, 0] }, { duration: 1, fill: "forwards" })
  if (!still()) plate.animate([{ backgroundColor: "transparent", boxShadow: "none" }, looks()], quick)
  const slides = new Map<HTMLElement, { by: number; animation: Animation }>()
  let [y, target, pointer, frame] = [own.top, index, event.clientY, 0]
  const follow = () => {
    y = pointer - top() - offset
    plate.style.translate = `0 ${y}px`
    handle.style.translate = `0 ${y - own.top}px`
    const middle = y + own.height / 2
    target = places.filter((one, i) => i !== index && one.top + one.height / 2 < middle).length
    all.forEach((one, i) => {
      if (i === index) return
      const by = i > index && i <= target ? -room : i < index && i >= target ? room : 0
      if ((slides.get(one)?.by ?? 0) === by) return
      const from = getComputedStyle(one).translate
      slides.get(one)?.animation.cancel()
      slides.set(one, {
        by,
        animation: one.animate(
          { translate: [from === "none" ? "0 0" : from, `0 ${by}px`] },
          { duration: still() ? 0 : 200, easing: glide, fill: "forwards" },
        ),
      })
    })
  }
  /** Close to an edge, the page scrolls. */
  const near = () => {
    const seen = pane.getBoundingClientRect()
    const by =
      pointer < seen.top + 40 ? pointer - seen.top - 40 : pointer > seen.bottom - 40 ? pointer - seen.bottom + 40 : 0
    if (by) {
      pane.scrollTop += by / 4
      follow()
    }
    frame = requestAnimationFrame(near)
  }
  frame = requestAnimationFrame(near)
  follow()
  const stop = new AbortController()
  const end = (isDropped: boolean) => {
    stop.abort()
    setTimeout(() => box.toggleAttribute("data-lifted", false), 200)
    cancelAnimationFrame(frame)
    const tops = all.map((one) => one.getBoundingClientRect().top)
    for (const { animation } of slides.values()) animation.cancel()
    hidden.cancel()
    handle.style.translate = ""
    const moved = isDropped && target !== index ? onDrop(target, tops) : undefined
    const placed = moved ?? block
    if (!moved)
      all.forEach((one, i) => {
        const by = tops[i]! - one.getBoundingClientRect().top
        if (one !== block && Math.abs(by) > 0.5 && !still()) one.animate({ translate: [`0 ${by}px`, "0 0"] }, quick)
      })
    onEnd(moved ? target : index)
    if (still()) return plate.remove()
    placed.animate({ opacity: [0, 0] }, 260)
    plate.animate(
      [
        { translate: `0 ${y}px`, ...looks() },
        {
          translate: `0 ${placed.getBoundingClientRect().top - top()}px`,
          backgroundColor: "transparent",
          boxShadow: "none",
        },
      ],
      { duration: 260, easing: glide, fill: "forwards" },
    ).onfinish = () => plate.remove()
  }
  const { signal } = stop
  handle.addEventListener(
    "pointermove",
    (event: PointerEvent) => {
      pointer = event.clientY
      follow()
    },
    { signal },
  )
  handle.addEventListener("pointerup", () => end(true), { signal })
  handle.addEventListener("pointercancel", () => end(false), { signal })
  addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") {
        event.preventDefault()
        event.stopPropagation()
        end(false)
      }
    },
    { signal, capture: true },
  )
}
