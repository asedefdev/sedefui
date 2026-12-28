import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "file-upload",
  title: "File Upload",
  kind: "component",
  group: "Input",
  version: "0.2.1",
  tier: "free",
  summary: "Takes files by choosing or dropping, sorts out those that do not fit, and shows how each one is doing.",
  keywords: ["dropzone", "drag and drop", "attachment", "file picker", "upload progress"],
  useWhen: [
    "The user adds documents or images to a record.",
    "Several files travel at once, and some of them may fail.",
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
  ],
  variants: [],
  accessibility: [
    "Say the limits in the area before the user picks a file: types, size and number.",
    "Say why a file was turned away in a FieldError or a Toast. The user must not have to guess.",
    'Name the file in removeLabel, such as "Remove contract.pdf".',
    'In error, say what the user can do. "Failed" is not enough.',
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
      version: "0.2.1",
      notes:
        "A file name in Latin letters no longer turns around from right to left. Shares how a size and a name are written with Conversation.",
    },
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})
