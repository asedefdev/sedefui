"use client"

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/registry/sedef/ui/context-menu"

const area = "grid h-32 place-items-center rounded-2xl bg-bed p-4 text-center text-sm text-muted-foreground"

export function ContextMenuStates({ long }: { long: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  const hint = t("Buraya sağ tıklayın ya da basılı tutun", "Right click or hold here")
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <ContextMenu>
        <ContextMenuTrigger className={area}>{t(`Bir belge. ${hint}`, `One file. ${hint}`)}</ContextMenuTrigger>
        <ContextMenuContent
          about={t("2026 yılı çerçeve sözleşmesi, imzalı nüsha", "Contract 2026")}
          note={t("2,1 MB, Lena Vogt dün yükledi", "2.1 MB, from Lena Vogt")}
        >
          <ContextMenuItem>{t("Yeni bir pencerede aç", "Open")}</ContextMenuItem>
          <ContextMenuItem disabled>{t("Adını değiştir", "Rename")}</ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>{t("Başka bir klasöre taşı", "Move to")}</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>{t("Sözleşmeler", "Contracts")}</ContextMenuItem>
              <ContextMenuItem>{t("Arşiv", "Archive")}</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive">{t("Sil", "Delete")}</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <ContextMenu>
        <ContextMenuTrigger className={area}>{t(`Boş alan. ${hint}`, `Empty space. ${hint}`)}</ContextMenuTrigger>
        <ContextMenuContent aria-label={t("Görünüm", "View")}>
          <ContextMenuCheckboxItem defaultChecked>{t("Gizli dosyaları göster", "Show hidden")}</ContextMenuCheckboxItem>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuLabel>{t("Sırala", "Sort by")}</ContextMenuLabel>
            <ContextMenuRadioGroup defaultValue="name">
              <ContextMenuRadioItem value="name">{t("Ada göre", "Name")}</ContextMenuRadioItem>
              <ContextMenuRadioItem value="date">{t("Son değişikliğe göre", "Last change")}</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>
      <ContextMenu disabled>
        <ContextMenuTrigger className={area}>
          {t("Burada menü yok, tarayıcınınki açılır", "No menu here, only the one of the browser")}
        </ContextMenuTrigger>
      </ContextMenu>
    </div>
  )
}
