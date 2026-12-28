"use client"

import * as React from "react"
import {
  FileUpload,
  FileUploadArea,
  FileUploadItem,
  FileUploadList,
  FileUploadTrigger,
  type UploadFile,
} from "@/registry/sedef/ui/file-upload"

const words = { waiting: "Waiting", uploading: "Uploading", done: "Uploaded", error: "Not uploaded" }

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
    <FileUpload
      maxSize={10_000_000}
      maxFiles={5}
      count={files.length}
      onSelect={send}
      className="max-w-md rounded-2xl bg-card shadow-raised p-(--space-inset)"
    >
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
  )
}
