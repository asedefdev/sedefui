"use client"

import * as React from "react"
import { AppFrame, AppPage } from "@/registry/sedef/ui/app-frame"
import { Button } from "@/registry/sedef/ui/button"
import { AccountMenuExample } from "./account-menu"
import { Menu } from "./sidebar"

const titles: Record<string, string> = {
  today: "Today",
  orders: "Orders",
  customers: "Customers",
  stock: "Stock agent",
  price: "Price agent",
}

/** Open the panel and watch the lines of the page: they stay. Pull the edge of the panel to give it more room. */
export function AppFrameExample() {
  const [page, setPage] = React.useState("today")
  const [isOpen, setOpen] = React.useState(false)
  return (
    <AppFrame
      className="h-168 w-full"
      place={page}
      labels={{ menu: "Menu", panel: "Stock agent", edge: "Width of the panel" }}
      panelOpen={isOpen}
      onPanelOpenChange={setOpen}
      panel={
        <div className="flex flex-col gap-(--space-stack) p-(--space-inset)">
          <h3 className="font-medium">Stock agent</h3>
          <p className="text-pretty text-muted-foreground">
            I have counted 640 of 900 products. Eleven of them are not in the system. I leave you a list, and change
            nothing.
          </p>
        </div>
      }
      menu={(narrow, onNarrowChange) => (
        <Menu
          page={page}
          onPageChange={setPage}
          narrow={narrow}
          onNarrowChange={onNarrowChange}
          footer={<AccountMenuExample narrow={narrow} />}
        />
      )}
    >
      <AppPage
        key={page}
        heading="h2"
        title={titles[page]!}
        note="Sunday, 27 December"
        actions={
          <Button variant="ghost" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)}>
            Ask the agent
          </Button>
        }
      >
        <p className="text-pretty">
          Forty-eight orders came in this week, and three of them are late. Deniz Market waits for stretch film, which
          runs out in March. The agent has an order over 200 rolls ready, and sends it once you agree.
        </p>
        <p className="text-pretty">
          Two customers changed their address. The website has the new ones, the invoices still have the old ones.
        </p>
      </AppPage>
    </AppFrame>
  )
}
