"use client"

import { ScrollArea } from "@/registry/sedef/ui/scroll-area"

export function ScrollAreaStates({ long }: { long: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  const lines = (count: number) =>
    Array.from({ length: count }, (_, index) => (
      <p key={index} className="flex h-11 items-center">
        <span className="truncate">
          {t(
            `${index + 1}. satır: teslimatın gümrükte bekleyen ikinci parçası için ek belge istendi`,
            `Line ${index + 1} of the note`,
          )}
        </span>
      </p>
    ))
  const box = "h-56 rounded-2xl bg-bed text-sm"
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <ScrollArea
        label={t("Notlar", "Notes")}
        className={box}
        place={(top) => t(`${Math.floor(top / 440) + 1}. bölüm, gümrük belgeleri`, `Part ${Math.floor(top / 440) + 1}`)}
        marks={[
          { id: "a", at: 0.2, label: t("Eksik belge", "A missing paper") },
          { id: "b", at: 0.75, label: t("İtiraz edilen tutar", "A disputed amount") },
        ]}
      >
        <div className="ps-4 pe-8">{lines(60)}</div>
      </ScrollArea>
      <ScrollArea label={t("Kısa not", "A short note")} className={box}>
        <div className="px-4">{lines(2)}</div>
      </ScrollArea>
      <ScrollArea label={t("Geniş plan", "A wide plan")} className={box}>
        <div className="flex w-max gap-3 p-4 pb-8">
          {Array.from({ length: 12 }, (_, index) => (
            <div key={index} className="flex h-60 w-32 flex-col justify-end rounded-xl bg-plate p-3 shadow-raised">
              {t(`${index + 1}. hafta`, `Week ${index + 1}`)}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
