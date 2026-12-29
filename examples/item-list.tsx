"use client"

import * as React from "react"
import { FileIcon, XIcon } from "@/registry/sedef/lib/icons"
import { LinkIcon } from "@/registry/sedef/lib/more-icons"
import { Button } from "@/registry/sedef/ui/button"
import { Item, ItemList } from "@/registry/sedef/ui/item-list"
import { toast } from "@/registry/sedef/ui/toast"

const start = [
  { id: "a", title: "Nordwerk Metall, invoice", note: "PDF, 2 pages, from Lena Vogt", size: "840 KB" },
  { id: "b", title: "Delivery note LS 7710", note: "Scan, read by Ledger", size: "1.2 MB" },
  { id: "c", title: "Photo of pallet 3", note: "From Selin Aras, at the gate", size: "3.4 MB" },
  { id: "d", title: "Contract 2026", note: "Runs until 31 December", size: "2.1 MB" },
]

/** Go over a row, and its actions take the place of the size. The arrow keys carry the choice along. */
export function ItemListExample() {
  const [files, setFiles] = React.useState(start)
  const [open, setOpen] = React.useState("a")
  const remove = (id: string) => {
    setFiles(files.filter((one) => one.id !== id))
    toast.add({ title: "One file was taken away", action: { label: "Undo", onClick: () => setFiles(files) } })
  }
  return (
    <div className="w-full max-w-lg rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <ItemList label="Files of this case" value={open} onValueChange={setOpen}>
        {files.map((one) => (
          <Item
            key={one.id}
            value={one.id}
            media={<FileIcon />}
            title={one.title}
            note={one.note}
            aside={one.size}
            actions={
              <>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Copy the link of ${one.title}`}
                  onClick={() => toast.add({ title: "The link was copied" })}
                >
                  <LinkIcon />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Take away ${one.title}`}
                  onClick={() => remove(one.id)}
                >
                  <XIcon />
                </Button>
              </>
            }
          />
        ))}
      </ItemList>
    </div>
  )
}
