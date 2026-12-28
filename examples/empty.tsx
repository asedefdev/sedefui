import { Button } from "@/registry/sedef/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/registry/sedef/ui/empty"

export function EmptyExample() {
  return (
    <Empty className="py-0">
      <EmptyHeader>
        <EmptyTitle>No members yet</EmptyTitle>
        <EmptyDescription>Invite people to edit pages together.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>Invite a member</Button>
      </EmptyContent>
    </Empty>
  )
}
