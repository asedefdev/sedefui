import { still } from "./motion"

/**
 * What glass does to the brightness of what lies behind it, from black to white in equal steps, so that text on it can always be read.
 * Light glass adds the same light to all three colors, dark glass takes the same share from each. That keeps the color: yellow stays yellow, and does not turn to milk or mud.
 */
export const glassCurves = {
  light: [0.66, 0.555, 0.45, 0.35, 0.255, 0.165, 0.085, 0.025, 0],
  dark: [0.8, 0.8, 0.8, 0.68, 0.57, 0.48, 0.43, 0.38, 0.36],
}
const weights = [0.2126, 0.7152, 0.0722] as const
/** A color from 0 to 1 as it looks through glass, before the glass adds its own. For counting contrast. */
export function throughGlass(mode: keyof typeof glassCurves, color: number[]) {
  const curve = glassCurves[mode]
  const at = color.reduce((sum, one, i) => sum + one * weights[i]!, 0) * (curve.length - 1)
  const from = Math.min(Math.floor(at), curve.length - 2)
  const share = curve[from]! + (curve[from + 1]! - curve[from]!) * (at - from)
  return color.map((one) => (mode === "light" ? Math.min(1, one + share) : one * share))
}

const svgNamespace = "http://www.w3.org/2000/svg"
const create = (name: string, attributes: Record<string, string | number>) => {
  const element = document.createElementNS(svgNamespace, name)
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value))
  return element
}
const area = { x: 0, y: 0, width: 1, height: 1, "color-interpolation-filters": "sRGB" }

let defs: SVGElement | undefined
/** The filters live in the document, once for all glass on the page. */
function drawer() {
  if (defs?.isConnected) return defs
  defs = create("svg", { "aria-hidden": "true", width: 0, height: 0, style: "position:absolute" })
  for (const [mode, curve] of Object.entries(glassCurves)) {
    const filter = create("filter", { id: `sedef-glass-${mode}`, ...area })
    const table = `type="table" tableValues="${curve.join(" ")}"`
    const row = `${weights.join(" ")} 0 0`
    filter.innerHTML = `<feColorMatrix values="${row} ${row} ${row} 0 0 0 1 0"/><feComponentTransfer result="share"><feFuncR ${table}/><feFuncG ${table}/><feFuncB ${table}/></feComponentTransfer><feComposite in="SourceGraphic" in2="share" operator="arithmetic" ${mode === "light" ? 'k2="1" k3="1"' : 'k1="1"'}/>`
    defs.append(filter)
  }
  document.body.append(defs)
  return defs
}

/** Draws an image from how far in from the edge of a rounded box each point is, and which way the edge there faces. */
function draw(
  width: number,
  height: number,
  radius: number,
  part: number,
  point: (pixels: Uint8ClampedArray, at: number, inward: number, faceX: number, faceY: number) => void,
) {
  const canvas = document.createElement("canvas")
  const [columns, rows] = ([canvas.width, canvas.height] = [
    Math.max(1, Math.round(width * part)),
    Math.max(1, Math.round(height * part)),
  ])
  const context = canvas.getContext("2d")!
  const image = context.createImageData(columns, rows)
  for (let row = 0; row < rows; row++)
    for (let column = 0; column < columns; column++) {
      const [x, y] = [(column + 0.5) / part - width / 2, (row + 0.5) / part - height / 2]
      // A strip, one pixel wide, has no sides.
      const [across, down] = [
        width === 1 ? -height : Math.abs(x) - width / 2 + radius,
        Math.abs(y) - height / 2 + radius,
      ]
      const [outX, outY] = [Math.max(across, 0), Math.max(down, 0)]
      const far = Math.hypot(outX, outY)
      const [faceX, faceY] = far > 0 ? [outX / far, outY / far] : across > down ? [1, 0] : [0, 1]
      point(
        image.data,
        (row * columns + column) * 4,
        radius - far - Math.min(Math.max(across, down), 0),
        Math.sign(x) * faceX,
        Math.sign(y) * faceY,
      )
    }
  context.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

const mix = (from: number, to: number, part: number) => from + (to - from) * Math.min(1, Math.max(0, part))
/** How a pane of this size is made. Larger glass is thicker: it bends more, and what lies behind it is softer. */
function make(width: number, height: number) {
  const side = width === 1 ? height : Math.min(width, height)
  const large = (side - 60) / 120
  return {
    depth: Math.min(side / 2, 34),
    thickness: Math.min(side * 0.55, 40),
    lift: Math.min(side * 0.35, 30),
    most: Math.min(side * 0.62, 70),
    soft: mix(2.6, 6, large),
    rim: mix(0.9, 2.4, large),
  }
}
const steps = 64
/** How far light moves at each step in from the edge, by the law of Snell for glass with a rounded rim. Near the edge it comes from so far in that the picture folds over. */
function refraction({ depth, thickness, lift, most }: ReturnType<typeof make>) {
  const rise = (at: number) => (1 - (1 - at) ** 4) ** 0.25
  const near = 0.002
  return Array.from({ length: steps + 1 }, (_, step) => {
    const at = Math.max(step / steps, near * 2)
    const slope = ((rise(Math.min(1, at + near)) - rise(at - near)) / (2 * near)) * (thickness / depth)
    const angle = Math.atan(slope)
    return Math.min(most, Math.tan(angle - Math.asin(Math.sin(angle) / 1.5)) * (thickness * rise(at) + lift))
  })
}

const lenses = new Map<string, { filter: SVGElement; users: number }>()
function take(key: string, width: number, height: number, radius: number) {
  const known = lenses.get(key)
  if (known) return void known.users++
  const pane = make(width, height)
  const moves = refraction(pane)
  const most = Math.max(...moves)
  // Red says how far across a point takes its light from, green how far down, and blue how soft it is.
  const map = draw(width, height, radius, width * height > 40_000 ? 0.5 : 1, (pixels, at, inward, faceX, faceY) => {
    const part = Math.min(1, Math.max(0, inward / pane.depth))
    const step = Math.min(steps - 1, Math.floor(part * steps))
    const move = part === 1 ? 0 : mix(moves[step]!, moves[step + 1]!, part * steps - step) / most
    pixels[at] = 128 - faceX * move * 127
    pixels[at + 1] = 128 - faceY * move * 127
    pixels[at + 2] = 255 * part * part * (3 - 2 * part)
    pixels[at + 3] = 255
  })
  // Glass bends blue light a little more than red. At the rim that parts the colors, as in the shell.
  const colors = [
    ["1 0 0 0 0 0 0 0 0 0 0 0 0 0 0", 0.95],
    ["0 0 0 0 0 0 1 0 0 0 0 0 0 0 0", 1],
    ["0 0 0 0 0 0 0 0 0 0 0 0 1 0 0", 1.05],
  ] as const
  const filter = create("filter", { id: `sedef-lens-${key}`, ...area })
  filter.innerHTML =
    `<feImage href="${map}" preserveAspectRatio="none" result="map"/><feColorMatrix in="map" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 1 0 0" result="middle"/>` +
    `<feGaussianBlur in="SourceGraphic" stdDeviation="${pane.rim}" edgeMode="duplicate" result="clear"/><feGaussianBlur in="SourceGraphic" stdDeviation="${pane.soft}" edgeMode="duplicate" result="soft"/>` +
    colors
      .map(
        ([only, more], i) =>
          `<feDisplacementMap in="clear" in2="map" scale="${(most * 2 * more).toFixed(2)}" xChannelSelector="R" yChannelSelector="G"/><feColorMatrix values="${only} 0 0 0 1 0" result="color${i}"/>`,
      )
      .join("") +
    `<feBlend in="color0" in2="color1" mode="screen"/><feBlend in2="color2" mode="screen" result="bent"/><feComposite in="soft" in2="middle" operator="in" result="heart"/><feMerge><feMergeNode in="bent"/><feMergeNode in="heart"/></feMerge>`
  drawer().append(filter)
  lenses.set(key, { filter, users: 1 })
}
function release(key: string | undefined) {
  const lens = key === undefined ? undefined : lenses.get(key)
  if (!lens || --lens.users > 0) return
  lens.filter.remove()
  lenses.delete(key!)
}

/** Only Chromium can bend what lies behind an element. The others accept the rule and then draw nothing, so asking them does not help. */
const canBend = () => {
  const { userAgentData } = navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }
  return userAgentData?.brands.some(({ brand }) => brand === "Chromium") ?? false
}

const shines = new Map<string, string>()
/** The light on the rim. It stands to the upper left, so it gathers in that corner, and in the one across, where it leaves. It has nine parts, of which the four corners never stretch. */
function shine(radius: number, slice: number, strength: number) {
  const key = [radius, slice, strength].join()
  const known = shines.get(key)
  if (known) return known
  const image = draw(slice * 2 + 1, slice * 2 + 1, radius, 2, (pixels, at, inward, faceX, faceY) => {
    const toward = faceX * -0.59 + faceY * -0.81
    const gathered = Math.abs(toward) ** 2.2 * (toward > 0 ? 1 : 0.75)
    // Nothing outside the round corner, and half a point on its very edge.
    const isInside = Math.min(1, Math.max(0, inward * 2 + 0.5))
    const [line, glow] = [Math.exp(-(((inward - 0.7) / 0.75) ** 2)), Math.exp(-inward / 7) * 0.22]
    pixels.fill(255, at, at + 3)
    pixels[at + 3] =
      255 * strength * isInside * Math.min(1, line * (0.2 + 0.8 * gathered) + glow * (0.3 + 0.7 * gathered))
  })
  const value = `url("${image}") ${slice * 2} / ${slice}px stretch`
  shines.set(key, value)
  return value
}

/** Where a finger or a pointer presses, light spreads through the glass, and goes out when it lets go. */
function lightUp(element: HTMLElement) {
  let running: Animation | undefined
  const press = (event: PointerEvent) => {
    if (still() || getComputedStyle(element).getPropertyValue("--on-glass").trim() !== "1") return
    const box = element.getBoundingClientRect()
    element.style.setProperty("--touch-at", `${event.clientX - box.left}px ${event.clientY - box.top}px`)
    running?.cancel()
    running = element.animate({ "--touch": [0, 1] }, { duration: 180, easing: "ease-out", fill: "forwards" })
    const leave = new AbortController()
    for (const end of ["pointerup", "pointercancel"])
      addEventListener(
        end,
        () => {
          leave.abort()
          const from = parseFloat(getComputedStyle(element).getPropertyValue("--touch")) || 0
          running?.cancel()
          running = element.animate({ "--touch": [Math.max(from, 0.6), 0] }, { duration: 500, easing: "ease-out" })
        },
        { signal: leave.signal },
      )
  }
  element.addEventListener("pointerdown", press)
  return () => {
    element.removeEventListener("pointerdown", press)
    running?.cancel()
  }
}

/**
 * A ref for an element with the class floating, veil or knob. In glass, light gathers on its rim, and where the browser can, it becomes a lens: what passes under it is soft in the middle and folds over at the rim.
 * A veil bends only at its top and bottom, and has no rim. A browser that cannot bend shows the frosted glass of the theme. In solid it does nothing. What the library opens above the page has it already.
 */
export function glass(element: HTMLElement | null) {
  if (!element) return
  const isStrip = element.classList.contains("veil")
  const bends = canBend()
  let key: string | undefined
  let timer = 0
  const fit = () => {
    // Nothing to make in solid, or for people who ask for less transparency.
    const style = getComputedStyle(element)
    if (style.getPropertyValue("--on-glass").trim() !== "1") return void delete element.dataset.shine
    // While it pours, its corners are those of a drop. One that has gone back stays so, and there is nothing to wait for.
    const pouring = element.getAnimations().find(({ id }) => id === "pour")
    if (pouring) return void (pouring.playState !== "finished" && pouring.finished.then(fit, () => {}))
    // A strip has the same edge all along, whatever its width.
    const [width, height] = [isStrip ? 1 : element.offsetWidth, element.offsetHeight]
    if (width === 0 || height === 0) return
    const least = Math.floor(Math.min(width, height) / 2)
    const radius = isStrip ? 0 : Math.round(Math.min(parseFloat(style.borderTopLeftRadius) || 0, least))
    if (!isStrip) {
      element.style.setProperty(
        "--shine",
        shine(radius, Math.min(radius + 12, least), parseFloat(style.getPropertyValue("--glass-shine")) || 1),
      )
      element.dataset.shine = ""
    }
    const next = `${width}-${height}-${radius}`
    if (!bends || next === key) return
    take(next, width, height, radius)
    element.style.setProperty("--lens", `url("#sedef-lens-${next}")`)
    element.dataset.lens = ""
    release(key)
    key = next
  }
  // While a size changes, the lens stretches with it. A new one is ground when it rests.
  const sizes = new ResizeObserver(() => {
    if (element.dataset.shine === undefined && key === undefined) return fit()
    clearTimeout(timer)
    timer = window.setTimeout(fit, 120)
  })
  sizes.observe(element, { box: "border-box" })
  const materials = new MutationObserver(fit)
  materials.observe(document.documentElement, { subtree: true, attributeFilter: ["data-material", "data-theme"] })
  const modes = new MutationObserver(fit)
  modes.observe(document.documentElement, { attributeFilter: ["class"] })
  const goOut = element.classList.contains("floating") ? lightUp(element) : undefined
  fit()
  return () => {
    clearTimeout(timer)
    sizes.disconnect()
    materials.disconnect()
    modes.disconnect()
    goOut?.()
    release(key)
    for (const name of ["lens", "shine"]) {
      delete element.dataset[name]
      element.style.removeProperty(`--${name}`)
    }
  }
}
