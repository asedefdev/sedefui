import type * as React from "react"

interface Drawing {
  /** The quiet layer behind: the thing itself. */
  back?: string
  /** The solid layer in front: what matters about it. */
  front?: string
  /** Lines in front, as wide as --icon-stroke says. */
  line?: string
}

/** A round shape for a Drawing. */
export const disc = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
/** A box with round corners for a Drawing. */
export const box = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`

/** An icon of the set. It takes the props of an svg. */
export type Icon = (props: React.ComponentProps<"svg">) => React.ReactNode

/** Draws a Sedef icon on a grid of 24: two layers in the color of the text around it. It takes the props of an svg. Screen readers skip it unless it has an aria-label. */
export const icon =
  ({ back, front, line }: Drawing): Icon =>
  (props) => (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="var(--icon-stroke)"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...(props["aria-label"] ? { role: "img" } : { "aria-hidden": true })}
      {...props}
    >
      {back && <path d={back} fill="currentColor" stroke="none" opacity="0.34" />}
      {front && <path d={front} fill="currentColor" stroke="none" />}
      {line && <path d={line} />}
    </svg>
  )
