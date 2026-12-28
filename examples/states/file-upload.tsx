"use client"

import {
  FileUpload,
  FileUploadArea,
  FileUploadItem,
  FileUploadList,
  FileUploadTrigger,
  type UploadFile,
} from "@/registry/sedef/ui/file-upload"

export function FileUploadStates({ long }: { long: boolean }) {
  const name = long ? "Uluslararası-satın-alma-sözleşmesi-değerlendirme-tutanağı-imzalı.pdf" : "contract.pdf"
  const words = long
    ? { waiting: "Sırasını bekliyor", uploading: "Yükleniyor", done: "Yüklendi", error: "Yüklenemedi" }
    : { waiting: "Waiting", uploading: "Uploading", done: "Uploaded", error: "Not uploaded" }
  const files: UploadFile[] = [
    { id: "a", name, size: 900, status: "waiting" },
    { id: "b", name, size: 1_240_000, status: "uploading", progress: 45 },
    { id: "c", name, size: 86_000, status: "done" },
    {
      id: "d",
      name,
      size: 24_000_000,
      status: "error",
      error: long ? "Bağlantı koptu. Yeniden deneyin ya da daha küçük bir dosya seçin." : "The connection was lost.",
    },
  ]
  return (
    <div className="flex max-w-lg flex-col gap-6">
      <FileUpload onSelect={() => {}}>
        <FileUploadArea>
          <p>
            {long
              ? "Dosyaları buraya bırakın ya da bilgisayarınızdan seçin. En çok 5 dosya, her biri 10 MB."
              : "Drop up to 5 files here, 10 MB each."}
          </p>
          <FileUploadTrigger>{long ? "Bilgisayardan seç" : "Choose files"}</FileUploadTrigger>
        </FileUploadArea>
        <FileUploadList aria-label="Files">
          {files.map((file) => (
            <FileUploadItem
              key={file.id}
              file={file}
              statusLabel={words[file.status]}
              locale={long ? "tr" : "en"}
              removeLabel={`Remove ${file.id}`}
              onRemove={() => {}}
              retryLabel={long ? "Yeniden dene" : "Retry"}
              onRetry={() => {}}
            />
          ))}
        </FileUploadList>
      </FileUpload>
      <FileUpload disabled onSelect={() => {}}>
        <FileUploadArea>
          <p>{long ? "Yükleme kapalı." : "Uploading is closed."}</p>
          <FileUploadTrigger>{long ? "Bilgisayardan seç" : "Choose files"}</FileUploadTrigger>
        </FileUploadArea>
      </FileUpload>
    </div>
  )
}
