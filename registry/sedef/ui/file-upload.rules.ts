import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "file-upload",
  title: "File Upload",
  kind: "component",
  group: "Input",
  version: "0.3.1",
  tier: "free",
  summary: "Takes files by choosing or dropping, sorts out those that do not fit, and shows how each one is doing.",
  keywords: [
    "dropzone",
    "drag and drop",
    "attachment",
    "file picker",
    "upload progress",
    "image picker",
    "profile picture",
    "avatar upload",
  ],
  useWhen: [
    "The user adds documents or images to a record.",
    "Several files travel at once, and some of them may fail.",
    "One picture stands for a person, an agent or a product, and is shown before it is saved. Use FileUploadPicture.",
  ],
  avoidWhen: [
    { when: "The user picks a file that is already in the app.", use: "Combobox, or Command for many files." },
    {
      when: "Rows of data are imported and have to be checked first.",
      use: "File Upload for the file, then Column Match for its columns and Row Check for its rows.",
    },
  ],
  parts: [
    {
      name: "FileUpload",
      description:
        "Knows the limits: accept, maxSize, maxFiles and the count so far. Gives the files to onSelect and the others to onReject with a reason. It sends nothing itself.",
    },
    { name: "FileUploadArea", description: "Where files can be dropped. Holds a short text and the trigger." },
    { name: "FileUploadTrigger", description: "Opens the file picker of the system. Takes the props of Button." },
    { name: "FileUploadList", description: "The files so far. Needs an aria-label." },
    {
      name: "FileUploadItem",
      description:
        "One file with its size, status and progress. Needs a statusLabel and the user's locale. onRemove and onRetry add buttons, with their texts.",
    },
    {
      name: "FileUploadPicture",
      description:
        "One picture: what there is, and the ways to another one. It is chosen, dropped or pasted. Belongs in a FileUpload with maxFiles={1}.",
    },
  ],
  variants: [
    {
      prop: "shape",
      value: "square | round | tile",
      meaning: "Of FileUploadPicture: round for a person and tile for an agent, as an Avatar cuts them.",
    },
    { prop: "busy", value: "true", meaning: "Of FileUploadPicture: it is being sent. Light passes over it." },
  ],
  accessibility: [
    "Say the limits in the area before the user picks a file: types, size and number.",
    "Say why a file was turned away in a FieldError or a Toast. The user must not have to guess.",
    'Name the file in removeLabel, such as "Remove contract.pdf".',
    'In error, say what the user can do. "Failed" is not enough.',
    "FileUploadPicture says by itself when a file cannot be read as a picture. Type and size come from onReject, so say those in error.",
  ],
  examples: [
    {
      title: "Documents of an application",
      kind: "good",
      code: `import { FileUpload, FileUploadArea, FileUploadItem, FileUploadList, FileUploadTrigger, type UploadFile } from "@/components/ui/file-upload"

const status = { waiting: "Waiting", uploading: "Uploading", done: "Uploaded", error: "Not uploaded" }

export function Documents({ files, send, remove }: { files: UploadFile[]; send: (files: File[]) => void; remove: (id: string) => void }) {
  return (
    <FileUpload accept=".pdf" maxSize={10_000_000} maxFiles={5} count={files.length} onSelect={send}>
      <FileUploadArea>
        <p>Up to 5 PDF files, 10 MB each.</p>
        <FileUploadTrigger>Choose files</FileUploadTrigger>
      </FileUploadArea>
      <FileUploadList aria-label="Documents">
        {files.map((file) => (
          <FileUploadItem key={file.id} file={file} statusLabel={status[file.status]} locale="en" removeLabel={\`Remove \${file.name}\`} onRemove={() => remove(file.id)} />
        ))}
      </FileUploadList>
    </FileUpload>
  )
}`,
    },
    {
      title: "The picture of a person",
      kind: "good",
      code: `import * as React from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { FileUpload, FileUploadPicture } from "@/components/ui/file-upload"

const words = { type: "Only pictures fit here.", size: "It is larger than 5 MB.", count: "Choose a single picture." }

export function Portrait({ initials, onChange }: { initials: string; onChange: (file?: File) => void }) {
  const [src, setSrc] = React.useState<string>()
  const [error, setError] = React.useState<string>()
  const show = (file?: File) => {
    if (src) URL.revokeObjectURL(src)
    setSrc(file && URL.createObjectURL(file))
    setError(undefined)
    onChange(file)
  }
  return (
    <FileUpload accept="image/*" maxSize={5_000_000} maxFiles={1} onSelect={([file]) => show(file)} onReject={([one]) => setError(words[one!.reason])}>
      <FileUploadPicture
        label="Your picture"
        shape="round"
        src={src}
        fallback={<Avatar><AvatarFallback>{initials}</AvatarFallback></Avatar>}
        chooseLabel="Choose a picture"
        changeLabel="Change"
        removeLabel="Remove"
        onRemove={() => show()}
        brokenLabel="This picture cannot be read. Choose another one."
        hint="PNG or JPG, up to 5 MB"
        error={error}
      />
    </FileUpload>
  )
}`,
    },
    {
      title: "A raw file input",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function Documents({ send }: { send: (files: FileList | null) => void }) {
  return <input type="file" onChange={(event) => send(event.target.files)} />
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["button", "theme"],
  lib: ["files"],
  screen: { unavailable: "Files come from the user's device, so the app itself asks for them." },
  changelog: [
    {
      version: "0.3.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    {
      version: "0.3.0",
      notes:
        "FileUploadPicture takes one picture and shows it before it is saved. It can be chosen, dropped or pasted, and says so when it cannot be read.",
    },
    {
      version: "0.2.1",
      notes:
        "A file name in Latin letters no longer turns around from right to left. Shares how a size and a name are written with Conversation.",
    },
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})
