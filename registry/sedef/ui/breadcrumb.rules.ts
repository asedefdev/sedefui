import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "breadcrumb",
  title: "Breadcrumb",
  kind: "component",
  group: "Navigation",
  version: "0.1.0",
  tier: "free",
  summary: "Shows where a page sits, with links to the levels above it.",
  keywords: ["breadcrumbs", "trail", "path", "hierarchy", "where am i"],
  useWhen: ["Pages are nested three levels deep or more."],
  avoidWhen: [
    { when: "The site has one or two levels.", use: "The main navigation alone." },
    { when: "The steps of a process.", use: 'Text such as "Step 2 of 4".' },
  ],
  parts: [
    { name: "Breadcrumb", description: "The navigation. aria-label is required." },
    { name: "BreadcrumbList", description: "The list of levels." },
    { name: "BreadcrumbItem", description: "One level." },
    {
      name: "BreadcrumbLink",
      description: 'A link to a level above. Pass render={<Link href="…" />} for a router link.',
    },
    { name: "BreadcrumbPage", description: "The current page. It is not a link." },
    { name: "BreadcrumbSeparator", description: "The arrow between two items. Put it beside them, not inside." },
    { name: "BreadcrumbEllipsis", description: "Stands for left-out levels." },
  ],
  variants: [],
  accessibility: [
    "Pass the aria-label in the language of the page.",
    "End with BreadcrumbPage, so the current page is marked.",
  ],
  examples: [
    {
      title: "Nested page",
      kind: "good",
      code: `import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"

export function Trail() {
  return (
    <Breadcrumb aria-label="Breadcrumb">
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="/pages">Pages</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Pricing</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}`,
    },
    {
      title: "Palette color on a link",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList } from "@/components/ui/breadcrumb"

export function Trail() {
  return (
    <Breadcrumb aria-label="Breadcrumb">
      <BreadcrumbList><BreadcrumbItem><BreadcrumbLink href="/pages" className="text-blue-600">Pages</BreadcrumbLink></BreadcrumbItem></BreadcrumbList>
    </Breadcrumb>
  )
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: { unavailable: "The app knows where the user is, an agent does not." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
