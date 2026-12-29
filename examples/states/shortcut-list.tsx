"use client"

import { ShortcutKeys, ShortcutList } from "@/registry/sedef/ui/shortcut-list"

export function ShortcutListStates({ long }: { long: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  return (
    <div className="flex max-w-3xl flex-col gap-8 text-sm">
      <ShortcutList
        label={t("Bu ekranın kısayolları", "Shortcuts of this screen")}
        groups={[
          {
            label: t("Bir faturanın üzerindeyken", "On an invoice"),
            items: [
              {
                keys: "Mod+Shift+Enter",
                label: t("Onayla, öde ve sıradaki açık faturaya geç", "Approve, pay and open the next"),
              },
              { keys: "h", label: t("Başka birine devret", "Hand over") },
            ],
          },
          { label: t("Her yerde", "Anywhere"), items: [{ keys: "Escape", label: t("Kapat", "Close") }] },
        ]}
        labels={{
          start: t(
            "Buraya tıklayın ve ne yaptığını öğrenmek istediğiniz tuşlara basın",
            "Click here and press any keys to find out what they do",
          ),
          listening: t("Dinliyor. Tuşlara basın", "Listening. Press any keys"),
          free: (keys) => t(`${keys} hâlâ boşta`, `${keys} is still free`),
        }}
      />
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {t("Aramak için", "Press")} <ShortcutKeys keys="Mod+k" /> {t("tuşlarına basın, kapatmak için", "to search and")}{" "}
        <ShortcutKeys keys="Escape" lit /> {t("yeter.", "to close.")}
      </p>
    </div>
  )
}
