import { Avatar, AvatarFallback, AvatarGroup, AvatarTeam, avatarTones } from "@/registry/sedef/ui/avatar"

const cuts = [1, 2, 3, 4, 5, 6, 7, 8] as const

export function AvatarStates({ long }: { long: boolean }) {
  const letters = long ? "İÇŞĞÜÖWM" : "BKSMTADE"
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-3">
        {avatarTones.map((tone, index) => (
          <Avatar key={tone} kind="agent" tone={tone} cut={cuts[index]!}>
            <AvatarFallback>{letters[index]}</AvatarFallback>
          </Avatar>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        {cuts.map((cut) => (
          <Avatar key={cut} kind="agent" size="sm" tone="sea" cut={cut}>
            <AvatarFallback>{letters[0]}</AvatarFallback>
          </Avatar>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Avatar>
          <AvatarFallback>{long ? "ŞÇ" : "AY"}</AvatarFallback>
        </Avatar>
        <Avatar kind="agent">
          <AvatarFallback>{letters[0]}</AvatarFallback>
        </Avatar>
        <Avatar kind="agent" tone="rose" cut={7}>
          <AvatarFallback>{letters.slice(0, 2)}</AvatarFallback>
        </Avatar>
        <Avatar kind="agent" tone="lagoon" cut={3} busy>
          <AvatarFallback>{letters[0]}</AvatarFallback>
        </Avatar>
        <AvatarGroup aria-label={long ? "Düzenleyenler" : "Editors"}>
          <Avatar aria-label="Ada Lovelace">
            <AvatarFallback>AL</AvatarFallback>
          </Avatar>
          <Avatar kind="agent" tone="moss" cut={4} aria-label="Kargo">
            <AvatarFallback>K</AvatarFallback>
          </Avatar>
          <Avatar kind="agent" tone="sunset" cut={3} aria-label="Bütçe">
            <AvatarFallback>B</AvatarFallback>
          </Avatar>
        </AvatarGroup>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {(["sm", "default", "lg", "xl"] as const).map((size) => (
          <Avatar key={size} size={size}>
            <AvatarFallback>{long ? "ŞÇ" : "AY"}</AvatarFallback>
          </Avatar>
        ))}
        {(["sm", "default", "lg", "xl"] as const).map((size) => (
          <Avatar key={size} kind="agent" tone="sea" cut={3} size={size}>
            <AvatarFallback>{letters[0]}</AvatarFallback>
          </Avatar>
        ))}
      </div>
      {(["default", "lg", "xl"] as const).map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-4">
          {[1, 2, 3, 4].map((count) => (
            <AvatarTeam key={count} size={size}>
              {avatarTones.slice(0, count).map((tone, index) =>
                index === 1 ? (
                  <Avatar key={tone}>
                    <AvatarFallback>{long ? "ŞÇ" : "AY"}</AvatarFallback>
                  </Avatar>
                ) : (
                  <Avatar key={tone} kind="agent" tone={avatarTones[index * 2]!} cut={cuts[index]!}>
                    <AvatarFallback>{letters[index]}</AvatarFallback>
                  </Avatar>
                ),
              )}
            </AvatarTeam>
          ))}
        </div>
      ))}
    </div>
  )
}
