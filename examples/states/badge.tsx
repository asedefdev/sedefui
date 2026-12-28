import { Badge } from "@/registry/sedef/ui/badge"

export function BadgeStates({ long }: { long: boolean }) {
  const names = long
    ? [
        "Uluslararası Satın Alma ve Tedarikçi İlişkileri",
        "Değerlendirme bekleniyor ve henüz onaylanmadı",
        "Işık",
        "Çözüm Ortakları",
        "Öğrenme",
        "Şubeler",
      ]
    : ["Finance", "Legal", "People", "Design", "Sales", "Support"]
  return (
    <div className="flex flex-wrap gap-2">
      {names.map((name, index) => (
        <Badge key={name} category={(index + 1) as 1}>
          {name}
        </Badge>
      ))}
    </div>
  )
}
