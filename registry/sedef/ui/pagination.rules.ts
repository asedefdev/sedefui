import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "pagination",
  title: "Pagination",
  kind: "component",
  group: "Navigation",
  version: "0.2.2",
  tier: "free",
  summary: "Moves between the pages of a long list.",
  keywords: ["pager", "page numbers", "next page", "previous page", "paging"],
  useWhen: ["A list has more entries than fit on one page, and the user may want to return to a certain page."],
  avoidWhen: [
    { when: "The list has fewer than about 25 entries.", use: "Show them all." },
    { when: "The user only reads on, as in a feed.", use: "A Button that loads more." },
  ],
  parts: [
    { name: "Pagination", description: "The navigation. aria-label is required." },
    {
      name: "PaginationContent",
      description:
        "The bed with the links. A plate lies under the current page. Previous and Next can stand inside it or beside it.",
    },
    { name: "PaginationItem", description: "Holds one link." },
    {
      name: "PaginationLink",
      description:
        'A page number. isActive marks the current page. Pass render={<Link href="…" />} for a router link, or only onClick when the page is not in the address.',
    },
    {
      name: "PaginationPrevious",
      description:
        "The previous page. Its children are the text, which only screen readers get on a phone. Without href, render or onClick it is shown as disabled.",
    },
    { name: "PaginationNext", description: "The next page. Works like PaginationPrevious." },
    { name: "PaginationEllipsis", description: "Stands for left-out pages." },
    {
      name: "PaginationTrack",
      description:
        "For more pages than fit side by side. The plate with the number is pulled along the way. onPageChange comes once, when the user lets go.",
    },
  ],
  variants: [],
  accessibility: [
    'Name the list it belongs to: aria-label="Pages of members".',
    'Give number links an aria-label such as "Page 2".',
    "PaginationTrack turns one page with the arrow keys and ten with Page Up and Page Down. Set the address in onPageChange.",
    "Keep the page in the address, so that a reload and the back button work.",
  ],
  examples: [
    {
      title: "Pages of a list",
      kind: "good",
      code: `import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"

export function MemberPages() {
  return (
    <Pagination aria-label="Pages of members">
      <PaginationContent>
        <PaginationItem><PaginationPrevious>Previous</PaginationPrevious></PaginationItem>
        <PaginationItem><PaginationLink href="?page=1" isActive aria-label="Page 1">1</PaginationLink></PaginationItem>
        <PaginationItem><PaginationLink href="?page=2" aria-label="Page 2">2</PaginationLink></PaginationItem>
        <PaginationItem><PaginationNext href="?page=2">Next</PaginationNext></PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}`,
    },
    {
      title: "Icon buttons without names",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { ChevronLeftIcon, ChevronRightIcon } from "@/lib/icons"
import { Button } from "@/components/ui/button"

export function MemberPages({ go }: { go: (step: number) => void }) {
  return (
    <>
      <Button size="icon" variant="outline" onClick={() => go(-1)}><ChevronLeftIcon /></Button>
      <Button size="icon" variant="outline" onClick={() => go(1)}><ChevronRightIcon /></Button>
    </>
  )
}`,
    },
  ],
  checks: ["icon-button-name"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "button", "rolling-number"],
  screen: { unavailable: "Data Table brings its own." },
  changelog: [
    {
      version: "0.2.2",
      notes: "The narrow form gets narrower still, so its two arrows stay on a phone when text is much larger.",
    },
    { version: "0.2.1", notes: "With 11 to 25 pages, all round numbers are named along the way of PaginationTrack." },
    {
      version: "0.2.0",
      notes: "The pages lie on one bed and a plate goes along. New: PaginationTrack for many pages.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
