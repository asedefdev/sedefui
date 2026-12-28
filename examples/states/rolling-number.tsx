import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

export function RollingNumberStates({ long }: { long: boolean }) {
  const texts = long
    ? ["₺1.284.500,75", "Bu hafta 1.250 sipariş 14 farklı şubeden gönderildi", "%12,5", "12:05"]
    : ["€1,488.60", "12 items", "4%", "12:05"]
  return (
    <div className="flex flex-col items-start gap-2">
      {texts.map((text) => (
        <RollingNumber key={text}>{text}</RollingNumber>
      ))}
    </div>
  )
}
