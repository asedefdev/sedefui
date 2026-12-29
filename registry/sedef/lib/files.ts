/** The size of a file, as people say it in their language. */
export function formatSize(bytes: number, locale: string) {
  const step = bytes < 1000 ? 0 : bytes < 1_000_000 ? 1 : bytes < 1_000_000_000 ? 2 : 3
  const unit = ["byte", "kilobyte", "megabyte", "gigabyte"][step]
  return new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "short", maximumFractionDigits: 1 }).format(
    bytes / 1000 ** step,
  )
}

/** A name and its ending. When there is no room, only the name is cut. */
export function splitName(name: string): [name: string, ending: string] {
  const dot = name.lastIndexOf(".")
  return dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""]
}

/** Reads the accept attribute the way a browser does, because a dropped file does not pass through it. */
export function accepts(accept: string | undefined, file: File) {
  if (!accept) return true
  const [name, type] = [file.name.toLowerCase(), file.type.toLowerCase()]
  return accept
    .toLowerCase()
    .split(",")
    .map((rule) => rule.trim())
    .some((rule) =>
      rule.startsWith(".")
        ? name.endsWith(rule)
        : rule.endsWith("/*")
          ? type.startsWith(rule.slice(0, -1))
          : rule !== "" && type === rule,
    )
}
