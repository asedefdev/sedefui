"use client"

import * as React from "react"
import { Avatar, AvatarFallback, avatarTones } from "@/registry/sedef/ui/avatar"
import { Button } from "@/registry/sedef/ui/button"
import {
  FileUpload,
  FileUploadArea,
  FileUploadItem,
  FileUploadList,
  FileUploadPicture,
  FileUploadTrigger,
  type UploadFile,
} from "@/registry/sedef/ui/file-upload"

const words = { waiting: "Waiting", uploading: "Uploading", done: "Uploaded", error: "Not uploaded" }

const wrong = {
  type: "Only pictures fit here.",
  size: "It is larger than 5 MB. Choose a smaller one.",
  count: "Choose a single picture.",
}

/** The face of an agent. Without a picture it keeps its letter, in a color that can be changed. */
function FaceOfAnAgent() {
  const [src, setSrc] = React.useState<string>()
  const [error, setError] = React.useState<string>()
  const [tone, setTone] = React.useState(1)
  const show = (file?: File) => {
    if (src) URL.revokeObjectURL(src)
    setSrc(file && URL.createObjectURL(file))
    setError(undefined)
  }
  return (
    <FileUpload
      accept="image/*"
      maxSize={5_000_000}
      maxFiles={1}
      onSelect={([file]) => show(file)}
      onReject={([one]) => setError(wrong[one!.reason])}
    >
      <FileUploadPicture
        label="Picture of Bookings"
        shape="tile"
        src={src}
        fallback={
          <Avatar kind="agent" tone={avatarTones[tone % avatarTones.length]} cut={3}>
            <AvatarFallback>B</AvatarFallback>
          </Avatar>
        }
        chooseLabel="Choose a picture"
        changeLabel="Change"
        removeLabel="Remove"
        onRemove={() => show()}
        brokenLabel="This picture cannot be read. Choose another one."
        hint="Or drop one here, up to 5 MB"
        error={error}
      >
        {!src && (
          <Button variant="ghost" size="sm" onClick={() => setTone(tone + 1)}>
            Another color
          </Button>
        )}
      </FileUploadPicture>
    </FileUpload>
  )
}

/** Sends nothing. The progress here is only for show. */
export function FileUploadExample() {
  const [files, setFiles] = React.useState<UploadFile[]>([
    { id: "contract", name: "contract.pdf", size: 1_240_000, status: "done" },
    { id: "logo", name: "logo.png", size: 86_000, status: "uploading", progress: 60 },
  ])
  const update = (id: string, change: Partial<UploadFile>) =>
    setFiles((now) => now.map((file) => (file.id === id ? { ...file, ...change } : file)))
  const send = (chosen: File[]) => {
    const added = chosen.map((file): UploadFile => ({
      id: crypto.randomUUID(),
      name: file.name,
      size: file.size,
      status: "uploading",
      progress: 15,
    }))
    setFiles((now) => [...now, ...added])
    for (const { id } of added) {
      setTimeout(() => update(id, { progress: 70 }), 500)
      setTimeout(() => update(id, { status: "done" }), 1200)
    }
  }
  return (
    <div className="flex w-full max-w-md flex-col gap-(--space-section) rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <FaceOfAnAgent />
      <FileUpload maxSize={10_000_000} maxFiles={5} count={files.length} onSelect={send}>
        <FileUploadArea>
          <p>Drop up to 5 files here, 10 MB each.</p>
          <FileUploadTrigger size="sm">Choose files</FileUploadTrigger>
        </FileUploadArea>
        <FileUploadList aria-label="Documents">
          {files.map((file) => (
            <FileUploadItem
              key={file.id}
              file={file}
              statusLabel={words[file.status]}
              locale="en"
              removeLabel={`Remove ${file.name}`}
              onRemove={() => setFiles((now) => now.filter(({ id }) => id !== file.id))}
            />
          ))}
        </FileUploadList>
      </FileUpload>
    </div>
  )
}
