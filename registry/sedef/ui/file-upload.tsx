"use client"

import * as React from "react"
import { Progress } from "@base-ui/react/progress"
import { cn } from "cn"

import { accepts, formatSize, splitName } from "@/registry/sedef/lib/files"
import {
  CircleAlertIcon,
  CircleCheckIcon,
  FileIcon,
  RotateCcwIcon,
  UploadIcon,
  XIcon,
} from "@/registry/sedef/lib/icons"
import { smoothHeight, smoothList, smoothText } from "@/registry/sedef/lib/motion"
import { Button, type ButtonProps } from "@/registry/sedef/ui/button"

/** A file in the list, and how far it is. */
interface UploadFile {
  id: string
  name: string
  /** In bytes. */
  size: number
  status: "waiting" | "uploading" | "done" | "error"
  /** From 0 to 100, while uploading. Leave it out when it is not known. */
  progress?: number
  /** Why it failed, and what to do about it. */
  error?: string
}
/** A file that was not taken, and why. */
interface RejectedFile {
  file: File
  reason: "type" | "size" | "count"
}

const Upload = React.createContext<{
  disabled: boolean
  open: () => void
  take: (files: File[]) => void
  trigger: React.RefObject<HTMLButtonElement | null>
} | null>(null)

function useUpload() {
  const upload = React.useContext(Upload)
  if (!upload) throw new Error("The parts of FileUpload must be inside it.")
  return upload
}

type FileUploadProps = Omit<React.ComponentProps<"div">, "onSelect"> & {
  /** Like the attribute of an input: "image/*,.pdf". */
  accept?: string
  /** The largest file, in bytes. */
  maxSize?: number
  /** How many files there may be. With 1, the user picks one at a time. */
  maxFiles?: number
  /** How many files there already are. */
  count?: number
  disabled?: boolean
  /** The files the user chose or dropped, already sorted out. The app sends them. */
  onSelect: (files: File[]) => void
  onReject?: (files: RejectedFile[]) => void
}

/** Knows the limits: accept, maxSize, maxFiles and the count so far. Gives the files to onSelect and the others to onReject with a reason. It sends nothing itself. */
function FileUpload({
  className,
  accept,
  maxSize = Infinity,
  maxFiles = Infinity,
  count = 0,
  disabled = false,
  onSelect,
  onReject,
  children,
  ...props
}: FileUploadProps) {
  const input = React.useRef<HTMLInputElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)

  const take = (files: File[]) => {
    const taken: File[] = []
    const rejected: RejectedFile[] = []
    for (const file of files) {
      const reason = !accepts(accept, file)
        ? "type"
        : file.size > maxSize
          ? "size"
          : count + taken.length >= maxFiles
            ? "count"
            : undefined
      if (reason) rejected.push({ file, reason })
      else taken.push(file)
    }
    if (taken.length > 0) onSelect(taken)
    if (rejected.length > 0) onReject?.(rejected)
  }

  return (
    <Upload value={{ disabled, take, trigger, open: () => input.current?.click() }}>
      <div
        data-slot="file-upload"
        className={cn("flex w-full min-w-0 flex-col gap-(--space-stack)", className)}
        {...props}
      >
        <input
          ref={input}
          type="file"
          hidden
          accept={accept}
          multiple={maxFiles !== 1}
          disabled={disabled}
          onChange={(event) => {
            take([...(event.currentTarget.files ?? [])])
            // Otherwise choosing the same file again would not count as a change.
            event.currentTarget.value = ""
          }}
        />
        {children}
      </div>
    </Upload>
  )
}

/** A folder looks like a file without a type, but it cannot be read. */
const droppedFiles = (data: DataTransfer) =>
  [...data.items]
    .filter((item) => item.kind === "file" && !item.webkitGetAsEntry()?.isDirectory)
    .flatMap((item) => item.getAsFile() ?? [])

/** What a place needs to take files that are dropped on it, and to show that it will. */
function useDrop() {
  const { disabled, take } = useUpload()
  const [over, setOver] = React.useState(false)
  // A file is being dragged somewhere over the window. The area shows itself before the pointer has found it.
  const [near, setNear] = React.useState(false)
  React.useEffect(() => {
    const enter = (event: DragEvent) => {
      if (event.dataTransfer?.types.includes("Files")) setNear(true)
    }
    const leave = (event: DragEvent) => {
      if (event.relatedTarget === null) setNear(false)
    }
    const end = () => setNear(false)
    const events = [
      ["dragenter", enter],
      ["dragleave", leave],
      ["drop", end],
      ["dragend", end],
    ] as const
    for (const [name, listener] of events) window.addEventListener(name, listener as EventListener, true)
    return () => {
      for (const [name, listener] of events) window.removeEventListener(name, listener as EventListener, true)
    }
  }, [])
  const inside = (event: React.DragEvent) =>
    event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)
  return {
    "data-near": near && !disabled ? "" : undefined,
    "data-over": over ? "" : undefined,
    "data-disabled": disabled ? "" : undefined,
    // Even when disabled, a dropped file must not replace the page. So it always takes the pointer.
    onDragOver: (event: React.DragEvent) => event.preventDefault(),
    onDragEnter: () => setOver(!disabled),
    onDragLeave: (event: React.DragEvent) => {
      if (!inside(event)) setOver(false)
    },
    onDrop: (event: React.DragEvent) => {
      event.preventDefault()
      setOver(false)
      if (!disabled) take(droppedFiles(event.dataTransfer))
    },
  }
}

/** Where files can be dropped. It holds the text and the trigger. */
function FileUploadArea({ className, children, ...props }: React.ComponentProps<"div">) {
  const { disabled, open } = useUpload()
  return (
    <div
      data-slot="file-upload-area"
      {...useDrop()}
      onClick={(event) => {
        if (!disabled && !(event.target as Element).closest("button, a, input")) open()
      }}
      className={cn(
        "group/area flex flex-col items-center gap-3 rounded-xl bg-foreground/4 p-(--space-section) text-center text-sm text-muted-foreground transition duration-200 not-data-disabled:hover:bg-foreground/6 data-disabled:opacity-50 data-disabled:**:data-[slot=file-upload-trigger]:opacity-100 data-near:bg-brand/8! data-over:bg-brand/16! motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="grid size-[calc(var(--control-height)+0.25rem)] place-items-center rounded-full bg-foreground/7 text-foreground transition duration-200 group-data-near/area:bg-brand/14 group-data-near/area:text-brand-text group-data-over/area:-translate-y-1 group-data-over/area:bg-brand! group-data-over/area:text-brand-foreground! motion-reduce:transition-none"
      >
        <UploadIcon className="size-4.5" />
      </span>
      {children}
    </div>
  )
}

/** Opens the file picker of the system. */
function FileUploadTrigger({ className, variant = "outline", onClick, ...props }: ButtonProps) {
  const { disabled, open, trigger } = useUpload()
  return (
    <Button
      ref={trigger}
      data-slot="file-upload-trigger"
      className={cn("text-foreground", className)}
      variant={variant}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event)
        open()
      }}
      {...props}
    />
  )
}

const pictureShapes = {
  square: "rounded-xl",
  round: "rounded-full",
  tile: "rounded-[calc(32%*min(1,var(--corner)*2))]",
}

interface FileUploadPictureProps {
  className?: string
  /** Names it for screen readers, such as "Picture of the bot". */
  label: string
  /** The picture there is, or the one just chosen: an address, or one made with URL.createObjectURL. */
  src?: string
  /** Stands there while there is no picture, such as an Avatar with a letter. It is stretched to the whole place. */
  fallback?: React.ReactNode
  /** "round" for a person, "tile" for an agent, as an Avatar cuts them. */
  shape?: keyof typeof pictureShapes
  /** On the button while there is no picture, such as "Choose a picture". */
  chooseLabel: string
  /** On the button once there is one, such as "Change". */
  changeLabel: string
  /** On the button that takes it away, such as "Remove". */
  removeLabel?: string
  /** Without it, the picture can only be changed. */
  onRemove?: () => void
  /** Said when the file is not a picture after all, such as "This picture cannot be read. Choose another one." */
  brokenLabel: string
  /** What fits, such as "PNG or JPG, up to 5 MB". */
  hint?: string
  /** What was wrong with the last one, and what to do. It takes the place of the hint. */
  error?: string
  /** It is being sent. Light passes over it. */
  busy?: boolean
  /** More that can be done, such as a button for another color. */
  children?: React.ReactNode
}

/** One picture: what there is, and the ways to another one. It is chosen, dropped or pasted. Belongs in a FileUpload with maxFiles={1}. */
function FileUploadPicture({
  className,
  label,
  src,
  fallback,
  shape = "square",
  chooseLabel,
  changeLabel,
  removeLabel,
  onRemove,
  brokenLabel,
  hint,
  error,
  busy = false,
  children,
}: FileUploadPictureProps) {
  const { disabled, open, take, trigger } = useUpload()
  // The one before stays until the next one is there, so the place is never empty.
  const [shown, setShown] = React.useState<string>()
  const [broken, setBroken] = React.useState<string>()
  const isBroken = src !== undefined && broken === src
  const isThere = src !== undefined && !isBroken
  const wrong = error ?? (isBroken ? brokenLabel : undefined)
  const said = wrong ?? hint
  return (
    <div
      role="group"
      aria-label={label}
      aria-busy={busy || undefined}
      data-slot="file-upload-picture"
      {...useDrop()}
      onPaste={(event) => {
        const files = [...event.clipboardData.files]
        if (disabled || files.length === 0) return
        event.preventDefault()
        take(files)
      }}
      className={cn(
        "group/area flex min-w-0 flex-wrap items-center gap-(--space-stack) rounded-2xl bg-foreground/4 p-(--space-stack) text-sm transition-colors duration-200 data-near:bg-brand/8! data-over:bg-brand/16! motion-reduce:transition-none",
        className,
      )}
    >
      <span
        aria-hidden="true"
        data-slot="file-upload-preview"
        onClick={() => {
          if (!disabled) open()
        }}
        className={cn(
          "relative isolate grid size-[calc(var(--control-height)*2)] shrink-0 place-items-center overflow-hidden bg-foreground/7",
          pictureShapes[shape],
        )}
      >
        <span className="absolute inset-0 grid place-items-center text-muted-foreground *:size-full *:rounded-[inherit] [&>svg]:size-6">
          {fallback ?? <UploadIcon />}
        </span>
        {[...new Set([shown, isBroken ? undefined : src])].map(
          (one) =>
            one !== undefined && (
              <img
                key={one}
                src={one}
                alt=""
                draggable={false}
                // It may have loaded or failed before React was there.
                ref={(picture) => {
                  if (!picture?.complete) return
                  if (picture.naturalWidth > 0) setShown(one)
                  else setBroken(one)
                }}
                onLoad={() => setShown(one)}
                onError={() => setBroken(one)}
                className={cn(
                  "absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 motion-reduce:transition-none",
                  isThere && one === shown && "opacity-100",
                )}
              />
            ),
        )}
        <span
          data-busy={busy ? "" : undefined}
          className={cn(
            "nacre-wait absolute inset-0 opacity-0 transition-opacity duration-300 motion-reduce:transition-none",
            busy && "opacity-100",
          )}
        />
        {/* What will happen when the file is let go. */}
        <span className="absolute inset-0 grid place-items-center bg-brand text-brand-foreground opacity-0 transition-opacity duration-200 group-data-over/area:opacity-100 motion-reduce:transition-none">
          <UploadIcon className="size-6" />
        </span>
      </span>
      <div className="flex min-w-0 flex-1 basis-32 flex-col gap-(--space-item)">
        <div className="-ms-(--space-item) flex min-w-0 flex-wrap items-center gap-y-(--space-item)">
          <FileUploadTrigger
            size="sm"
            variant="secondary"
            className="ms-(--space-item) bg-plate shadow-raised transition duration-200 hover:bg-plate motion-reduce:transition-none"
          >
            <span ref={smoothText}>{isThere ? changeLabel : chooseLabel}</span>
          </FileUploadTrigger>
          {onRemove && (
            <span
              inert={!isThere}
              className={cn(
                "grid grid-cols-[0fr] opacity-0 transition-[grid-template-columns,opacity] duration-250 ease-out motion-reduce:transition-none",
                isThere && "grid-cols-[1fr] opacity-100",
              )}
            >
              <span className="min-w-0 overflow-clip [overflow-clip-margin:4px]">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={disabled}
                  className="ms-(--space-item)"
                  onClick={() => {
                    trigger.current?.focus()
                    onRemove()
                  }}
                >
                  {removeLabel}
                </Button>
              </span>
            </span>
          )}
          {children && <span className="ms-(--space-item) flex flex-wrap gap-(--space-item)">{children}</span>}
        </div>
        {/* An error is read out. The hint is not, because it was there before. */}
        <p
          ref={smoothHeight}
          role={wrong === undefined ? undefined : "alert"}
          className={cn(
            "min-w-0 text-xs text-pretty wrap-anywhere text-muted-foreground transition-colors duration-200 empty:hidden motion-reduce:transition-none",
            wrong !== undefined && "text-destructive",
          )}
        >
          {said && <span ref={smoothText}>{said}</span>}
        </p>
      </div>
    </div>
  )
}

type FileUploadListProps = React.ComponentProps<"ul"> &
  /** Names the list, or points to the heading that does. */
  ({ "aria-label": string } | { "aria-labelledby": string })

/** The files so far. Needs an aria-label. */
function FileUploadList({ className, ...props }: FileUploadListProps) {
  return (
    <ul
      ref={smoothList}
      data-slot="file-upload-list"
      className={cn("relative flex min-w-0 flex-col gap-(--space-item) empty:hidden", className)}
      {...props}
    />
  )
}

type FileUploadItemProps = Omit<React.ComponentProps<"li">, "children"> & {
  file: UploadFile
  /** Says the status in words, such as "Uploading". */
  statusLabel: string
  /** The user's language, for the size. */
  locale: string
} & ({ onRemove: () => void; removeLabel: string } | { onRemove?: undefined; removeLabel?: string }) &
  /** Names the button that is there when the file failed. */
  ({ onRetry: () => void; retryLabel: string } | { onRetry?: undefined; retryLabel?: string })

/** While it is sent, the item itself fills up. */
function FileUploadItem({
  className,
  file,
  statusLabel,
  locale,
  removeLabel,
  onRemove,
  retryLabel,
  onRetry,
  ...props
}: FileUploadItemProps) {
  const { trigger } = useUpload()
  const item = React.useRef<HTMLLIElement>(null)

  // When it leaves with the focus inside, the focus goes on to the next file. This runs while the item is still there.
  React.useLayoutEffect(() => {
    const element = item.current
    const list = trigger
    return () => {
      if (!element?.contains(document.activeElement)) return
      const next = element.nextElementSibling?.querySelector<HTMLElement>("[data-remove]")
      ;(next ?? list.current)?.focus()
    }
  }, [trigger])

  const { name, size, status, progress, error } = file
  const [start, end] = splitName(name)
  const icon = "col-start-1 row-start-1 size-(--icon-size) opacity-0 transition-opacity motion-reduce:transition-none"
  return (
    <li
      ref={item}
      data-slot="file-upload-item"
      data-status={status}
      className={cn(
        "group/file relative isolate flex min-w-0 items-center gap-3 rounded-xl bg-bed px-[calc(var(--control-padding)+0.25rem)] py-[calc(var(--space-item)+0.125rem)] text-sm transition-colors duration-200 data-[status=error]:bg-destructive/8 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="grid shrink-0 place-items-center">
        <FileIcon
          className={cn(
            icon,
            "text-muted-foreground",
            (status === "waiting" || status === "uploading") && "opacity-100",
          )}
        />
        <CircleCheckIcon className={cn(icon, "text-success", status === "done" && "opacity-100")} />
        <CircleAlertIcon className={cn(icon, "text-destructive", status === "error" && "opacity-100")} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p
          data-slot="file-upload-name"
          title={name}
          dir="auto"
          className="flex max-w-full min-w-0 self-start font-medium"
        >
          <span className="truncate whitespace-pre">{start}</span>
          <span className="shrink-0 whitespace-pre">{end}</span>
        </p>
        <p className="text-xs wrap-anywhere text-muted-foreground tabular-nums">
          {formatSize(size, locale)} ·{" "}
          <span
            ref={smoothText}
            className="transition-colors group-data-[status=error]/file:text-destructive motion-reduce:transition-none"
          >
            {statusLabel}
            {error && status === "error" && `. ${error}`}
          </span>
        </p>
      </div>
      <span className="flex shrink-0 items-center gap-0.5 empty:hidden">
        {onRetry && status === "error" && (
          <Button variant="ghost" size="icon-sm" aria-label={retryLabel} onClick={onRetry}>
            <RotateCcwIcon />
          </Button>
        )}
        {onRemove && (
          <Button data-remove="" variant="ghost" size="icon-sm" aria-label={removeLabel} onClick={onRemove}>
            <XIcon />
          </Button>
        )}
      </span>
      <Progress.Root
        value={status === "done" ? 100 : (progress ?? (status === "uploading" ? null : 0))}
        locale={locale}
        aria-label={name}
        aria-hidden={status === "uploading" ? undefined : true}
        className="absolute inset-(--plate-inset) -z-1 transition-opacity duration-300 aria-hidden:opacity-0 motion-reduce:transition-none"
      >
        <Progress.Track className="block h-full overflow-hidden rounded-[calc(var(--radius)+var(--spacing)*1.5-var(--plate-inset))]">
          <Progress.Indicator
            data-busy={status === "uploading" ? "" : undefined}
            className="nacre-wait relative block rounded-[calc(var(--radius)+var(--spacing)*1.5-var(--plate-inset))] bg-plate transition-[width] duration-200 data-indeterminate:w-full motion-reduce:transition-none"
          />
        </Progress.Track>
      </Progress.Root>
    </li>
  )
}

export {
  FileUpload,
  FileUploadArea,
  FileUploadItem,
  FileUploadList,
  FileUploadPicture,
  type FileUploadPictureProps,
  FileUploadTrigger,
  type RejectedFile,
  type UploadFile,
}
