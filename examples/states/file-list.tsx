"use client"

import * as React from "react"
import { FileList, type ListedFile } from "@/registry/sedef/ui/file-list"
import { documents, fileLabels } from "../file-list"
import { InLanguage, languageOf } from "../in-language"
import { languages, speak } from "../language"

const none = () => {}

/** One being read, a document with nine versions, only for reading, and no documents. */
export function FileListStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const [open, setOpen] = React.useState("contract")
  const [many, setMany] = React.useState("contract")
  const all = {
    label: t("Documents", "Belgeler", "المستندات"),
    locale: languages[language].locale,
    labels: fileLabels(language),
  }
  const names = [
    t("Invoice 20902.pdf", "Marmara Seramik Sanayi ve Ticaret, aralık ayı faturası 20902.pdf", "فاتورة 20902.pdf"),
    t("Contract 2026.pdf", "Çerçeve sözleşme ve bütün ekleri, imzalı son hâli.pdf", "عقد 2026.pdf"),
  ]
  const files: ListedFile[] = documents
    .slice(0, 3)
    .map((file, at) => ({ ...file, name: names[at] ?? file.name, pending: at === 0 }))
  const nine: ListedFile = {
    ...documents[1]!,
    versions: Array.from({ length: 9 }, (_, at) => ({
      number: at + 1,
      by: "Deniz Kaya",
      when: `${at + 3} Nov`,
      size: "1.1 MB",
    })),
  }
  return (
    <InLanguage language={language}>
      <FileList {...all} files={files} value={open} onValueChange={setOpen} onAdd={none} onOpen={none} />
      <FileList {...all} files={[nine, documents[3]!]} value={many} onValueChange={setMany} onOpen={none} />
      <FileList
        {...all}
        files={[]}
        value=""
        onValueChange={none}
        empty={t("No document yet.", "Henüz belge yok.", "لا مستندات بعد.")}
      />
    </InLanguage>
  )
}
