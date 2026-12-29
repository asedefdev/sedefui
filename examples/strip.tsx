"use client"

import { Strip } from "@/registry/sedef/ui/strip"

/** Name, number, pages, and how the page is laid out: how wide its lines are, in percent. */
const documents: [name: string, about: string, lines: number[]][] = [
  ["Order", "4500128, 2 pages", [46, 0, 88, 92, 78, 0, 60, 60]],
  ["Order confirmation", "Rhein Chemie Handel, 1 page", [58, 0, 90, 84, 0, 40]],
  ["Delivery note", "LS-20418, 3 pages", [38, 0, 94, 94, 94, 94, 70]],
  ["Weighing slip", "Gate 2, 07:42", [52, 0, 34, 34, 34]],
  ["Safety data sheet", "Solvent R7, 14 pages", [70, 0, 92, 88, 94, 80, 90, 44]],
  ["Inspection report", "Sample 118, 4 pages", [64, 0, 76, 92, 0, 92, 58]],
  ["Freight papers", "CMR 77120, 2 pages", [44, 0, 90, 60, 90, 60, 90]],
  ["Customs release", "Not needed within the EU", [54, 0, 82, 40]],
  ["Invoice", "INV-2048, €18,240", [36, 0, 94, 94, 94, 0, 30]],
  ["Payment", "Paid on 22 December", [50, 0, 66, 38]],
]

/** Three have room. The buttons go on by three, the arrow keys and the wheel one by one. */
export function StripExample() {
  return (
    <div className="w-full max-w-3xl">
      <Strip
        label="Papers of delivery LS-20418"
        locale="en"
        min={210}
        labels={{
          previous: "Previous papers",
          next: "Next papers",
          place: (from, to, all) => (from === to ? `${from} of ${all}` : `${from} to ${to} of ${all}`),
        }}
      >
        {documents.map(([name, about, lines]) => (
          <a
            key={name}
            href={`#${name.toLowerCase().replaceAll(" ", "-")}`}
            className="flex min-w-0 flex-col gap-3 rounded-2xl bg-plate p-(--plate-inset) pb-4 shadow-raised transition-shadow duration-200 outline-hidden hover:shadow-lifted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            <span aria-hidden="true" className="flex h-36 flex-col gap-2 rounded-xl bg-bed p-4">
              {lines.map((width, index) => (
                <span
                  key={index}
                  style={{ width: `${width}%` }}
                  className={
                    index === 0
                      ? "h-2 rounded-full bg-foreground/45"
                      : width
                        ? "h-1 rounded-full bg-foreground/20"
                        : "h-1"
                  }
                />
              ))}
            </span>
            <span className="min-w-0 px-2.5">
              <span className="block truncate font-medium">{name}</span>
              <span className="block truncate text-muted-foreground">{about}</span>
            </span>
          </a>
        ))}
      </Strip>
    </div>
  )
}
