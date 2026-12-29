"use client"

import * as React from "react"
import { formatSize } from "@/registry/sedef/lib/files"
import { FileList, type FileListLabels, type ListedFile } from "@/registry/sedef/ui/file-list"
import { toast } from "@/registry/sedef/ui/toast"
import { type Language, languages, speak } from "./language"

export function fileLabels(language: Language): FileListLabels {
  const t = speak(language)
  const say = (value: number) => value.toLocaleString(languages[language].locale)
  return {
    version: (number) => t(`Version ${say(number)}`, `Sürüm ${say(number)}`, `الإصدار ${say(number)}`),
    versions: t("Version", "Sürüm", "الإصدار"),
    read: (count) =>
      count
        ? t(
            `${say(count)} ${count === 1 ? "field" : "fields"}`,
            `${say(count)} alan`,
            count === 1 ? "حقل واحد" : `${say(count)} حقول`,
          )
        : t("nothing read", "okunan yok", "لم يُقرأ شيء"),
    readings: t("Read from it", "Buradan okunanlar", "ما قُرئ منه"),
    none: t("No field takes its value from it.", "Hiçbir alan değerini buradan almıyor.", "لا يأخذ أي حقل قيمته منه."),
    old: (last) =>
      t(
        `The fields are read from version ${say(last)}, not from this one.`,
        `Alanlar bu sürümden değil, sürüm ${say(last)} içinden okunuyor.`,
        `تُقرأ الحقول من الإصدار ${say(last)}، لا من هذا.`,
      ),
    hint: t(
      "Drop a file on a document to make it the new version.",
      "Yeni sürüm yapmak için dosyayı bir belgenin üstüne bırakın.",
      "أفلت ملفًا فوق مستند ليصبح الإصدار الجديد.",
    ),
    drop: (number) =>
      t(
        `Let go to add version ${say(number)}`,
        `Bırakın, sürüm ${say(number)} olsun`,
        `أفلت لإضافة الإصدار ${say(number)}`,
      ),
    add: t("New version", "Yeni sürüm", "إصدار جديد"),
    open: t("Open the document", "Belgeyi aç", "فتح المستند"),
  }
}
export const documents: ListedFile[] = [
  {
    id: "invoice",
    name: "Invoice 20902.pdf",
    versions: [
      { number: 1, by: "Selin Aras", when: "18 Dec", size: "212 KB" },
      { number: 2, by: "Ledger", when: "21 Dec", size: "218 KB" },
    ],
    lines: [0.45, 0.3, 0, 0.9, 0.7, 0.85, 0, 0.95, 0.95, 0.6, 0, 0.8],
    read: [
      { field: "Number", value: "INV-20902", line: 1, from: 0, to: 0.3 },
      { field: "Supplier", value: "Marmara Seramik", line: 3, from: 0, to: 0.42 },
      { field: "Amount", value: "€12,680", line: 11, from: 0.55, to: 0.8 },
    ],
  },
  {
    id: "contract",
    name: "Contract 2026.pdf",
    versions: [
      { number: 1, by: "Deniz Kaya", when: "3 Oct", size: "1.1 MB" },
      { number: 2, by: "Deniz Kaya", when: "19 Oct", size: "1.1 MB" },
      { number: 3, by: "Ada Yılmaz", when: "3 Nov", size: "1.2 MB" },
    ],
    lines: [0.6, 0, 0.95, 0.9, 0.95, 0.5, 0, 0.95, 0.85, 0.95, 0.9, 0.4],
    read: [
      { field: "Payment terms", value: "45 days", line: 4, from: 0.3, to: 0.52 },
      { field: "Ends", value: "31 Dec 2028", line: 9, from: 0.6, to: 0.9 },
    ],
  },
  {
    id: "delivery",
    name: "Delivery note 4418.jpg",
    versions: [{ number: 1, by: "Mert Aydın", when: "17 Dec", size: "3.4 MB" }],
    lines: [0.5, 0.35, 0, 0.7, 0.7, 0.7, 0.7, 0, 0.3],
    read: [{ field: "Counted", value: "432 of 480", line: 5, from: 0.35, to: 0.65 }],
  },
  {
    id: "photo",
    name: "Photo of the damage.jpg",
    versions: [{ number: 1, by: "Mert Aydın", when: "17 Dec", size: "2.8 MB" }],
    lines: [0.4, 0.8, 0.8, 0.8, 0.8, 0.8],
  },
]
const labels = fileLabels("en")

/** The papers behind an invoice. Drop a file on one of them, and it becomes its new version. */
export function FileListExample() {
  const [files, setFiles] = React.useState(documents)
  const [open, setOpen] = React.useState("invoice")
  const add = (id: string, file: File) => {
    const change = (make: (one: ListedFile) => ListedFile) =>
      setFiles((old) => old.map((one) => (one.id === id ? make(one) : one)))
    const size = formatSize(file.size, "en-GB")
    change((one) => ({
      ...one,
      pending: true,
      versions: [...one.versions, { number: one.versions.at(-1)!.number + 1, by: "You", when: "just now", size }],
    }))
    setTimeout(() => {
      change((one) => ({ ...one, pending: false }))
      toast.add({
        title: `${file.name} is the new version`,
        description: "Look at the fields that were read from it.",
      })
    }, 1600)
  }
  return (
    <div className="w-full max-w-4xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <FileList
        label="Documents of INV-20902"
        files={files}
        value={open}
        onValueChange={setOpen}
        onAdd={add}
        locale="en-GB"
        labels={labels}
      />
    </div>
  )
}
