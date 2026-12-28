import { afterEach, expect, test } from "vitest"
import { cdp } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { Skeleton } from "./skeleton"

const devtools = () => cdp() as unknown as { send(method: string, params: object): Promise<unknown> }
const motion = (value: string) =>
  devtools().send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value }] })
afterEach(() => motion(""))

test("is hidden from screen readers and still under reduced motion", async () => {
  await motion("no-preference")
  const screen = await render(<Skeleton className="h-4 w-40" />)
  const element = screen.container.querySelector("[data-slot=skeleton]")!
  expect(element.getAttribute("aria-hidden")).toBe("true")
  expect(getComputedStyle(element, "::after").animationName).not.toBe("none")
  await motion("reduce")
  expect(getComputedStyle(element, "::after").animationName).toBe("none")
  await expectNoAxeViolations(screen.container)
})
