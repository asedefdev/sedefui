import { Avatar, AvatarFallback, AvatarGroup } from "@/registry/sedef/ui/avatar"

export function AvatarExample() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="flex items-center gap-2 text-sm">
        <Avatar>
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>
        Ada Lovelace
      </div>
      <div className="flex items-center gap-2 text-sm">
        <Avatar kind="agent" busy>
          <AvatarFallback>H</AvatarFallback>
        </Avatar>
        Helper, at work
      </div>
      <div className="flex items-center gap-2 text-sm">
        <Avatar kind="agent" tone="sea" cut={1}>
          <AvatarFallback>B</AvatarFallback>
        </Avatar>
        Bookings
      </div>
      <div className="flex items-center gap-2 text-sm">
        <Avatar kind="agent" tone="sunset" cut={3}>
          <AvatarFallback>B</AvatarFallback>
        </Avatar>
        Budget
      </div>
      <div className="flex items-center gap-2 text-sm">
        <Avatar kind="agent" tone="lilac" cut={6}>
          <AvatarFallback>B</AvatarFallback>
        </Avatar>
        Bulletin
      </div>
      <AvatarGroup aria-label="Editors">
        <Avatar aria-label="Alan Turing">
          <AvatarFallback>AT</AvatarFallback>
        </Avatar>
        <Avatar aria-label="Grace Hopper">
          <AvatarFallback>GH</AvatarFallback>
        </Avatar>
        <Avatar aria-label="Three more">
          <AvatarFallback>+3</AvatarFallback>
        </Avatar>
      </AvatarGroup>
    </div>
  )
}
