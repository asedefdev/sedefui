"use client"

import type { TableSelection, TableView } from "@/registry/sedef/lib/table-view"
import { Button } from "@/registry/sedef/ui/button"
import {
  DataTable,
  type DataTableColumn,
  DataTableColumns,
  type DataTableLabels,
  type DataTableProps,
  DataTableSelectionBar,
} from "@/registry/sedef/ui/data-table"

const none = () => {}
interface Row {
  id: string
  name: string
  term: string
  balance: number
}

export function DataTableStates({ long }: { long: boolean }) {
  const locale = long ? "tr" : "en"
  const number = new Intl.NumberFormat(locale)
  const labels: DataTableLabels = long
    ? {
        columns: "Sütunlar",
        move: (column) => `${column} sütununu taşı`,
        moveHelp: "Almak için Enter, taşımak için ok tuşları, bırakmak için Enter. Escape geri koyar.",
        moved: (column, position, count) => `${column}: ${position} / ${count}`,
        select: "Seç",
        selectPage: "Bu sayfayı seç",
        selected: (count) => `${count} müşteri seçili`,
        selectAll: (count) => `Uyan ${count} müşterinin hepsini seç`,
        clear: "Seçimi bırak",
        pageSize: "Sayfadaki satır sayısı",
        range: (from, to, total) => `${total} müşteriden ${from}–${to}`,
        pages: "Sayfalar",
        previous: "Önceki",
        next: "Sonraki",
        loading: "Yükleniyor",
        error: "Müşteriler alınamadı. Bağlantınızı denetleyip yeniden deneyin.",
        retry: "Yeniden dene",
      }
    : {
        columns: "Columns",
        move: (column) => `Move ${column}`,
        moveHelp: "Press Enter to pick it up, the arrow keys to move it, Enter to put it down. Escape puts it back.",
        moved: (column, position, count) => `${column} is now ${position} of ${count}`,
        select: "Select",
        selectPage: "Select this page",
        selected: (count) => `${count} selected`,
        selectAll: (count) => `Select all ${count}`,
        clear: "Clear selection",
        pageSize: "Rows per page",
        range: (from, to, total) => `${from}–${to} of ${total}`,
        pages: "Pages",
        previous: "Previous",
        next: "Next",
        loading: "Loading",
        error: "The customers could not be loaded.",
        retry: "Try again",
      }
  const columns: DataTableColumn<Row>[] = [
    {
      id: "name",
      header: long ? "Müşterinin tam ticari unvanı" : "Customer",
      cell: ({ name }) => name,
      sortBy: ({ name }) => name,
      alwaysShown: true,
    },
    { id: "term", header: long ? "Ödeme vadesi" : "Payment term", cell: ({ term }) => term },
    {
      id: "balance",
      header: long ? "Açık bakiye" : "Balance",
      cell: ({ balance }) => number.format(balance),
      sortBy: ({ balance }) => balance,
      numeric: true,
    },
  ]
  const rows = [1, 2, 3].map((id): Row => ({
    id: String(id),
    name: long ? `Işıklar Uluslararası Nakliyat ve Ticaret A.Ş. ${id}` : `Customer ${id}`,
    term: long ? "Fatura tarihinden itibaren 45 iş günü" : "45 days",
    balance: id * 12480,
  }))
  const view: TableView<string> = {
    version: 1,
    sorting: [{ column: "name", direction: "asc" }],
    columns: columns.map(({ id }) => ({ id })),
    pageSize: 25,
    filter: null,
  }

  const show = (
    key: string,
    props: Partial<DataTableProps<Row, string>>,
    selection: TableSelection<string> = { kind: "records", ids: [] },
  ) => (
    <DataTable
      key={key}
      aria-label={key}
      columns={columns}
      records={rows}
      recordId={({ id }) => id}
      recordLink={() => <a href="#row" />}
      view={view}
      onViewChange={none}
      page={1}
      onPageChange={none}
      selection={selection}
      onSelectionChange={none}
      empty={long ? "Henüz müşteri yok. İlkini ekleyin ya da bir dosyadan aktarın." : "No customers yet."}
      noMatch={long ? "Uyan müşteri yok. Daha az sözcükle deneyin." : "No customer matches."}
      labels={labels}
      locale={locale}
      onRetry={none}
      {...props}
    >
      <DataTableColumns />
      <DataTableSelectionBar>
        <Button size="sm">{long ? "Vadeyi değiştir" : "Change term"}</Button>
      </DataTableSelectionBar>
    </DataTable>
  )
  return (
    <div className="flex flex-col gap-10">
      {show("ready", {})}
      {show("one selected", {}, { kind: "records", ids: ["2"] })}
      {show("all selected", { page: 50, total: 1228 }, { kind: "records", ids: ["1", "2", "3"] })}
      {show("refreshing", { state: "refreshing" })}
      {show("empty", { records: [] })}
      {show("no match", { records: [], view: { ...view, filter: "x" } })}
      {show("error", { records: [], state: "error" })}
      {show("loading", { records: [], state: "loading" })}
    </div>
  )
}
