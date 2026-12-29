"use client"

import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import { Button } from "@/registry/sedef/ui/button"
import {
  FileUpload,
  FileUploadArea,
  FileUploadItem,
  FileUploadList,
  FileUploadPicture,
  type FileUploadPictureProps,
  FileUploadTrigger,
  type UploadFile,
} from "@/registry/sedef/ui/file-upload"

/** Two hills and a sun, drawn here so that nothing has to be loaded. */
const picture = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><path fill="#cfe3ee" d="M0 0h80v80H0z"/><circle cx="56" cy="24" r="9" fill="#f3b562"/><path fill="#5d8a86" d="m0 58 26-24 30 30 24-14v30H0z"/></svg>',
)}`

function Picture({
  long,
  arabic,
  disabled,
  ...props
}: Partial<FileUploadPictureProps> & { long: boolean; arabic?: boolean; disabled?: boolean }) {
  const t = (tr: string, en: string, ar: string) => (arabic ? ar : long ? tr : en)
  return (
    <FileUpload accept="image/*" maxFiles={1} disabled={disabled} onSelect={() => {}}>
      <FileUploadPicture
        label={t("Botun resmi", "Picture of the bot", "صورة البوت")}
        shape="tile"
        fallback={
          <Avatar kind="agent" tone="lagoon" cut={3}>
            <AvatarFallback>{arabic ? "ح" : "B"}</AvatarFallback>
          </Avatar>
        }
        chooseLabel={t("Resim seç", "Choose a picture", "اختر صورة")}
        changeLabel={t("Başka bir resim seç", "Change", "تغيير")}
        removeLabel={t("Kaldır", "Remove", "إزالة")}
        onRemove={() => {}}
        brokenLabel={t(
          "Bu resim açılamadı. Başka bir resim seçin.",
          "This picture cannot be read. Choose another one.",
          "تعذر فتح هذه الصورة. اختر صورة أخرى.",
        )}
        hint={t("PNG ya da JPG, en çok 5 MB", "PNG or JPG, up to 5 MB", "PNG أو JPG، حتى 5 ميغابايت")}
        {...props}
      />
    </FileUpload>
  )
}

export function FileUploadStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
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
      <Picture long={long} arabic={arabic}>
        <Button variant="ghost" size="sm">
          {arabic ? "لون آخر" : long ? "Başka renk" : "Another color"}
        </Button>
      </Picture>
      <Picture long={long} arabic={arabic} src={picture} />
      <Picture long={long} arabic={arabic} src={picture} shape="round" busy />
      <Picture long={long} arabic={arabic} src="data:image/png;base64,AAAA" shape="square" fallback={undefined} />
      <Picture long={long} arabic={arabic} src={picture} shape="square" disabled />
    </div>
  )
}
