"use client"

import * as React from "react"
import { FileTextIcon, HomeIcon, UsersIcon } from "@/registry/sedef/lib/more-icons"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import { Sidebar, SidebarGroup, SidebarItem } from "@/registry/sedef/ui/sidebar"
import { looks } from "./agents"

const pages = [
  { id: "today", label: "Today", icon: <HomeIcon />, waiting: 3 },
  { id: "orders", label: "Orders", icon: <FileTextIcon />, waiting: 0 },
  { id: "customers", label: "Customers", icon: <UsersIcon />, waiting: 0 },
]
const agents = [
  { id: "stock", name: "Stock agent", letters: "St", doing: "640 / 900", busy: true },
  { id: "price", name: "Price agent", letters: "Pr", doing: "idle", busy: false },
] as const

interface MenuProps {
  page: string
  onPageChange: (page: string) => void
  narrow: boolean
  onNarrowChange?: (narrow: boolean) => void
  footer?: React.ReactNode
}

/** The pages of a small shop and its agents. */
export function Menu({ page, onPageChange, narrow, onNarrowChange, footer }: MenuProps) {
  return (
    <Sidebar
      label="Main"
      title="Marmara Shop"
      narrow={narrow}
      onNarrowChange={onNarrowChange}
      narrowLabel="Narrow the menu"
      widenLabel="Widen the menu"
      footer={footer}
    >
      <SidebarGroup>
        {pages.map(({ id, label, icon, waiting }) => (
          <SidebarItem
            key={id}
            icon={icon}
            current={page === id}
            aside={waiting > 0 ? waiting : undefined}
            attention={waiting > 0}
            render={<button type="button" />}
            onClick={() => onPageChange(id)}
          >
            {label}
          </SidebarItem>
        ))}
      </SidebarGroup>
      <SidebarGroup label="Agents">
        {agents.map(({ id, name, letters, doing, busy }) => (
          <SidebarItem
            key={id}
            icon={
              <Avatar kind="agent" {...looks[id]} size="sm" busy={busy}>
                <AvatarFallback>{letters}</AvatarFallback>
              </Avatar>
            }
            current={page === id}
            aside={doing}
            busy={busy}
            render={<button type="button" />}
            onClick={() => onPageChange(id)}
          >
            {name}
          </SidebarItem>
        ))}
      </SidebarGroup>
    </Sidebar>
  )
}

/** Fold it with the button at the top. The icons stay where they are. */
export function SidebarExample() {
  const [page, setPage] = React.useState("today")
  const [isNarrow, setNarrow] = React.useState(false)
  return (
    <div className="flex h-136 w-60 max-w-full">
      <Menu page={page} onPageChange={setPage} narrow={isNarrow} onNarrowChange={setNarrow} />
    </div>
  )
}
