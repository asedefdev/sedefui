"use client"

import * as React from "react"
import { FileIcon, UserIcon } from "@/registry/sedef/lib/icons"
import { AppFrame, AppPage } from "@/registry/sedef/ui/app-frame"
import { Button } from "@/registry/sedef/ui/button"
import { Sidebar, SidebarGroup, SidebarItem } from "@/registry/sedef/ui/sidebar"

const none = () => {}

/** With the panel closed, open, and lying over a page that has too little room. Then without a panel, on the light of the theme. */
export function AppFrameStates({ long }: { long: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  const frame = (label: string, isOpen?: boolean, column?: number) => (
    <AppFrame
      className="h-72"
      column={column}
      place="orders"
      {...(isOpen === undefined
        ? { ground: "wash", labels: { menu: t("Menü", "Menu") } }
        : {
            panelOpen: isOpen,
            onPanelOpenChange: none,
            labels: {
              menu: t("Menü", "Menu"),
              panel: `${label} ${t("Ajan", "Agent")}`,
              edge: t("Panelin genişliği", "Width of the panel"),
            },
            panel: (
              <p className="p-(--space-inset) text-pretty">
                {t(
                  "Geciken üç siparişin müşterilerine yazabilirim. Göndermeden önce sana gösteririm.",
                  "I can write to the customers of the three late orders. You see it before it is sent.",
                )}
              </p>
            ),
          })}
      menu={(narrow, onNarrowChange) => (
        <Sidebar
          label={label}
          title={t("Kuzey Ege Ambalaj ve Lojistik", "Workshop")}
          narrow={narrow}
          onNarrowChange={onNarrowChange}
          narrowLabel={t("Daralt", "Narrow")}
          widenLabel={t("Genişlet", "Widen")}
        >
          <SidebarGroup>
            <SidebarItem href="#orders" icon={<FileIcon />} current aside={3} attention>
              {t("Siparişler", "Orders")}
            </SidebarItem>
            <SidebarItem href="#customers" icon={<UserIcon />}>
              {t("Müşteriler", "Customers")}
            </SidebarItem>
          </SidebarGroup>
        </Sidebar>
      )}
    >
      <AppPage
        heading="h2"
        title={t("Teslimi geciken bütün siparişler", "Orders")}
        note={t(
          "Bu ay kırk sekiz sipariş geldi, üç tanesi gecikti.",
          "48 orders came in this month, 3 of them are late.",
        )}
        actions={<Button variant="ghost">{t("Yardım", "Help")}</Button>}
      >
        <div className="h-24 rounded-xl bg-bed" />
      </AppPage>
    </AppFrame>
  )
  return (
    <div className="flex flex-col gap-6">
      {frame(t("Kapalı", "Closed"), false)}
      {frame(t("Açık", "Open"), true, 24)}
      <div className="max-w-200">{frame(t("Üstte", "Over the page"), true)}</div>
      {frame(t("Ajansız", "Without an agent"))}
    </div>
  )
}
