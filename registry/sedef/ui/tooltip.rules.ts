import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "tooltip",
  title: "Tooltip",
  kind: "component",
  group: "Overlay",
  version: "0.1.0",
  tier: "free",
  summary: "A short hint that shows on hover and keyboard focus.",
  keywords: ["hint", "hover text", "title", "help bubble"],
  useWhen: ["An icon button needs a few words of explanation.", "A shortcut is worth showing next to its button."],
  avoidWhen: [
    {
      when: "The user needs the text to finish the task.",
      use: "FieldDescription, or text on the page. Touch screens have no hover.",
    },
    { when: "It holds a link, a button or more than one sentence.", use: "Popover." },
  ],
  parts: [
    { name: "TooltipProvider", description: "Shares the delay between tooltips. Put one around the app." },
    { name: "Tooltip", description: "Holds one hint and its trigger." },
    {
      name: "TooltipTrigger",
      description: 'The control it explains. Pass render={<Button size="icon" aria-label="…" />}.',
    },
    { name: "TooltipContent", description: "The hint. Takes side, align and sideOffset." },
  ],
  variants: [],
  accessibility: [
    "An icon button keeps its own aria-label. The hint is read as a description, not as the name.",
    "Put it only on controls that can take focus, or keyboard users never see it.",
    "Do not repeat the visible label of a button.",
  ],
  examples: [
    {
      title: "Icon button with a hint",
      kind: "good",
      code: `import { ArchiveIcon } from "@/lib/more-icons"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export function ArchiveButton({ onArchive }: { onArchive: () => void }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="ghost" size="icon" aria-label="Archive" onClick={onArchive} />}><ArchiveIcon /></TooltipTrigger>
      <TooltipContent>Archive. Members can still find it.</TooltipContent>
    </Tooltip>
  )
}`,
    },
    {
      title: "Hint used instead of a name",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { ArchiveIcon } from "@/lib/more-icons"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export function ArchiveButton() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="ghost" size="icon" />}><ArchiveIcon /></TooltipTrigger>
      <TooltipContent>Archive</TooltipContent>
    </Tooltip>
  )
}`,
    },
  ],
  checks: ["icon-button-name"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: { unavailable: "Touch screens cannot open it. An agent writes help into the Field." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
