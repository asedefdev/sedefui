import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "picture-cards",
  title: "Picture Cards",
  kind: "component",
  group: "Display",
  version: "0.2.0",
  tier: "free",
  summary: "Things that are known by how they look. One alone takes the whole width, more stand two by two.",
  keywords: ["card grid", "gallery", "thumbnail", "projects", "sites", "templates", "image card", "cover"],
  useWhen: ["People know the thing by its look: their sites, templates, rooms, products.", "There are about 1 to 20."],
  avoidWhen: [
    { when: "They are known by their name or number.", use: "Item List." },
    { when: "A picture is looked at closely.", use: "Media View." },
    { when: "They are files.", use: "File List." },
  ],
  parts: [
    {
      name: "PictureCards",
      description: "Things that are known by how they look. One alone takes the whole width, more stand two by two.",
    },
    {
      name: "PictureCard",
      description:
        "One of them. The whole card is the link. fallback is drawn while there is no picture, and where it could not be loaded.",
    },
  ],
  variants: [
    {
      prop: "viewTransitionName",
      value: '"site-12"',
      meaning:
        "Of PictureCard: the picture goes along to the page that opens. The same name stands on the picture there, and only once on each page.",
    },
  ],
  accessibility: [
    "Each card is one link with its name. The line below and the end are read out after it. The picture is not, because the name says what it is.",
    "Put no other buttons into a card.",
  ],
  examples: [
    {
      title: "The sites of one person",
      kind: "good",
      code: `import { Badge } from "@/components/ui/badge"
import { PictureCard, PictureCards } from "@/components/ui/picture-cards"
import { ImageIcon } from "@/lib/more-icons"

export function Sites({ sites }: { sites: { id: string; name: string; address: string; picture?: string; state: string }[] }) {
  return (
    <PictureCards aria-label="Your sites">
      {sites.map((site) => (
        <PictureCard key={site.id} name={site.name} note={site.address} src={site.picture} fallback={<ImageIcon />} aside={<Badge>{site.state}</Badge>} render={<a href={"/sites/" + site.id} />} />
      ))}
    </PictureCards>
  )
}`,
    },
    {
      title: "A color that no theme knows",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { PictureCard } from "@/components/ui/picture-cards"

export function Site({ id, name, picture }: { id: string; name: string; picture: string }) {
  return <PictureCard className="bg-[#fff7ed]" name={name} src={picture} fallback={null} render={<a href={"/sites/" + id} />} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  lib: [],
  screen: { unavailable: "Where its links lead and which pictures are shown is up to the app." },
  changelog: [
    {
      version: "0.2.0",
      notes:
        "No drawing changes the shape of the place it stands in. It can be used from a server component. viewTransitionName lets the picture go along to the next page.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
