import type { Check } from "../context"
import { descendants, hasUnknownContent } from "../jsx-tree"

const titles: Record<string, string> = {
  DialogContent: "DialogTitle",
  AlertDialogContent: "AlertDialogTitle",
  SheetContent: "SheetTitle",
}

/** Every window has a title, because that is how a screen reader names it. */
export const dialogTitle: Check = ({ elements }) =>
  elements.flatMap((element) => {
    const title = titles[element.sedef ?? ""]
    if (!title || [...descendants(element)].some((inner) => inner.sedef === title)) return []
    return [
      {
        check: "dialog-title",
        start: element.start,
        severity: hasUnknownContent(element) ? "warning" : "error",
        fix: `Render a ${title} inside ${element.sedef}. Add className="sr-only" if it must not be visible.`,
      },
    ]
  })
