"use client"

import { FileIcon, UserIcon } from "@/registry/sedef/lib/icons"
import { ArchiveIcon, HomeIcon } from "@/registry/sedef/lib/more-icons"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import { Sidebar, SidebarGroup, SidebarItem } from "@/registry/sedef/ui/sidebar"
import { looks } from "../agents"

export function SidebarStates({ long }: { long: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  const agent = (id: keyof typeof looks, short: string, busy = false) => (
    <Avatar kind="agent" {...looks[id]} size="sm" busy={busy}>
      <AvatarFallback>{short}</AvatarFallback>
    </Avatar>
  )
  const menu = (label: string, narrow: boolean, withButton = true) => (
    <Sidebar
      label={label}
      title={t("Kuzey Ege Ev ve Bahçe Atölyesi", "Home Workshop")}
      narrow={narrow}
      onNarrowChange={withButton ? () => {} : undefined}
      narrowLabel={t("Daralt", "Narrow")}
      widenLabel={t("Genişlet", "Widen")}
      footer={
        <ul>
          <SidebarItem
            icon={
              <Avatar size="sm">
                <AvatarFallback>N</AvatarFallback>
              </Avatar>
            }
            href="#account"
          >
            Nora
          </SidebarItem>
        </ul>
      }
    >
      <SidebarGroup>
        <SidebarItem href="#all" icon={<FileIcon />} aside={7}>
          {t("Bütün işler", "All tasks")}
        </SidebarItem>
        <SidebarItem href="#mine" icon={<UserIcon />} current aside={3} attention>
          {t("Seni bekleyenler", "Waiting for you")}
        </SidebarItem>
      </SidebarGroup>
      <SidebarGroup label={t("Projeler", "Projects")}>
        <SidebarItem href="#autumn" icon={<ArchiveIcon />} aside="1.284">
          {t("Sonbahar ve kış koleksiyonunun bütün fotoğrafları", "Autumn collection")}
        </SidebarItem>
        <SidebarItem href="#store" icon={<HomeIcon />}>
          {t("Yeni mağaza", "New store")}
        </SidebarItem>
      </SidebarGroup>
      <SidebarGroup label={t("Agent'lar", "Agents")}>
        <SidebarItem href="#stock" icon={agent("stock", "St", true)} aside={t("Çalışıyor", "At work")} busy>
          {t("Stok", "Stock")}
        </SidebarItem>
        <SidebarItem href="#words" icon={agent("words", "Tr")} aside={t("Sana soruyor", "Asks you")} attention>
          {t("Çeviri ve yazım", "Translate")}
        </SidebarItem>
      </SidebarGroup>
    </Sidebar>
  )
  return (
    <div className="flex h-128 flex-wrap gap-6">
      {menu("Wide", false)}
      {menu("Narrow", true)}
      {!long && menu("Without a button", false, false)}
    </div>
  )
}
