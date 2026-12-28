import { CopyIcon } from "@/registry/sedef/lib/icons"
import { ArchiveIcon } from "@/registry/sedef/lib/more-icons"
import { Button } from "@/registry/sedef/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/registry/sedef/ui/tooltip"

export function TooltipExample() {
  return (
    <TooltipProvider>
      <div className="flex gap-1">
        <Tooltip>
          <TooltipTrigger render={<Button variant="ghost" size="icon" aria-label="Copy link" />}>
            <CopyIcon />
          </TooltipTrigger>
          <TooltipContent>Anyone with the link can read the page</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger render={<Button variant="ghost" size="icon" aria-label="Archive" />}>
            <ArchiveIcon />
          </TooltipTrigger>
          <TooltipContent>Members can still find it</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  )
}
