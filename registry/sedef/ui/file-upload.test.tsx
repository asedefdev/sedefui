import * as React from "react"
import { afterEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import {
  FileUpload,
  FileUploadArea,
  FileUploadItem,
  FileUploadList,
  FileUploadPicture,
  type FileUploadPictureProps,
  FileUploadTrigger,
  type UploadFile,
} from "./file-upload"

afterEach(() => page.viewport(1024, 768))
const file = (name: string, type = "", size = 10) => new File([new Uint8Array(size)], name, { type })
const files: UploadFile[] = [
  { id: "a", name: "sözleşme.pdf", size: 1_240_000, status: "uploading", progress: 40 },
  { id: "b", name: "logo.png", size: 900, status: "done" },
  { id: "c", name: "liste.csv", size: 12_000, status: "error", error: "Bağlantı koptu." },
]
const words = { waiting: "Bekliyor", uploading: "Yükleniyor", done: "Yüklendi", error: "Yüklenemedi" }

function Example({
  initial = [],
  onRetry,
  ...props
}: Partial<React.ComponentProps<typeof FileUpload>> & { initial?: UploadFile[]; onRetry?: () => void }) {
  const [list, setList] = React.useState(initial)
  return (
    <FileUpload onSelect={() => {}} {...props}>
      <FileUploadArea>
        <p>Dosyaları buraya bırakın</p>
        <FileUploadTrigger>Dosya seç</FileUploadTrigger>
      </FileUploadArea>
      <FileUploadList aria-label="Dosyalar">
        {list.map((item) => (
          <FileUploadItem
            key={item.id}
            file={item}
            statusLabel={words[item.status]}
            locale="tr"
            removeLabel={`${item.name} dosyasını kaldır`}
            onRemove={() => setList((now) => now.filter(({ id }) => id !== item.id))}
            retryLabel="Yeniden dene"
            onRetry={onRetry}
          />
        ))}
      </FileUploadList>
    </FileUpload>
  )
}
const input = () => document.querySelector<HTMLInputElement>("input[type=file]")!
const area = () => document.querySelector<HTMLElement>("[data-slot=file-upload-area]")!
const drag = (type: string, dropped: File[], relatedTarget?: Element) => {
  const dataTransfer = new DataTransfer()
  for (const one of dropped) dataTransfer.items.add(one)
  const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer, relatedTarget })
  area().dispatchEvent(event)
  return event
}
const names = (call: unknown) => (call as File[]).map(({ name }) => name)

test("gives chosen and dropped files to the app", async () => {
  const onSelect = vi.fn()
  await render(<Example onSelect={onSelect} />)
  await userEvent.upload(input(), [file("bir.txt"), file("iki.txt")])
  expect(names(onSelect.mock.calls[0]![0])).toEqual(["bir.txt", "iki.txt"])
  expect(drag("dragover", []).defaultPrevented).toBe(true)
  drag("drop", [file("üç.txt")])
  expect(names(onSelect.mock.calls[1]![0])).toEqual(["üç.txt"])
})
test("shows where to drop as soon as a file is dragged over the window, and stops when it leaves", async () => {
  await render(<Example onSelect={() => {}} />)
  const over = (type: string, { files = true, to = null as Element | null } = {}) => {
    const dataTransfer = new DataTransfer()
    if (files) dataTransfer.items.add(file("bir.txt"))
    document.body.dispatchEvent(new DragEvent(type, { bubbles: true, dataTransfer, relatedTarget: to }))
  }
  over("dragenter", { files: false })
  await expect.poll(() => area().hasAttribute("data-near")).toBe(false)
  over("dragenter")
  await expect.poll(() => area().hasAttribute("data-near")).toBe(true)
  over("dragleave", { to: document.body })
  await expect.poll(() => area().hasAttribute("data-near")).toBe(true)
  over("dragleave")
  await expect.poll(() => area().hasAttribute("data-near")).toBe(false)
  over("dragenter")
  over("drop")
  await expect.poll(() => area().hasAttribute("data-near")).toBe(false)
})
test("sorts out files by type, size and count, and says why", async () => {
  const onSelect = vi.fn()
  const onReject = vi.fn()
  await render(
    <Example accept="image/*,.pdf" maxSize={100} maxFiles={4} count={2} onSelect={onSelect} onReject={onReject} />,
  )
  drag("drop", [
    file("a.png", "image/png"),
    file("b.PDF"),
    file("c.exe"),
    file("d.jpg", "image/jpeg", 101),
    file("e.gif", "image/gif"),
  ])
  expect(names(onSelect.mock.calls[0]![0])).toEqual(["a.png", "b.PDF"])
  expect(onReject.mock.calls[0]![0].map((one: { file: File; reason: string }) => [one.file.name, one.reason])).toEqual([
    ["c.exe", "type"],
    ["d.jpg", "size"],
    ["e.gif", "count"],
  ])
})
test("tells the app nothing when nothing was taken", async () => {
  const onSelect = vi.fn()
  await render(<Example accept=".pdf" onSelect={onSelect} />)
  drag("drop", [file("a.png", "image/png")])
  expect(onSelect).not.toHaveBeenCalled()
})
test("choosing the same file again works", async () => {
  const onSelect = vi.fn()
  await render(<Example onSelect={onSelect} />)
  await userEvent.upload(input(), file("bir.txt"))
  await userEvent.upload(input(), file("bir.txt"))
  expect(onSelect).toHaveBeenCalledTimes(2)
})
test("the area shows that it will take the file, and calms down when it leaves", async () => {
  await render(<Example />)
  const over = () => area().hasAttribute("data-over")
  drag("dragenter", [file("a.txt")])
  await expect.poll(over).toBe(true)
  drag("dragleave", [], area().querySelector("button")!)
  await settle()
  expect(over()).toBe(true)
  drag("dragleave", [], document.body)
  await expect.poll(over).toBe(false)
})
test("a file dropped on a disabled area does not replace the page", async () => {
  await render(<Example disabled />)
  const { left, top, width, height } = area().getBoundingClientRect()
  for (const [x, y] of [
    [0.1, 0.1],
    [0.5, 0.5],
    [0.5, 0.85],
  ] as const) {
    // What the browser would drop on, not what the test chooses.
    const target = document.elementFromPoint(left + width * x, top + height * y)!
    const dataTransfer = new DataTransfer()
    dataTransfer.items.add(file("bir.txt"))
    for (const type of ["dragover", "drop"]) {
      const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer })
      target.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
    }
  }
})
test("takes nothing while disabled", async () => {
  const onSelect = vi.fn()
  await render(<Example disabled onSelect={onSelect} />)
  drag("dragenter", [file("a.txt")])
  drag("drop", [file("a.txt")])
  expect(onSelect).not.toHaveBeenCalled()
  expect(area().hasAttribute("data-over")).toBe(false)
  await expect.element(page.getByRole("button", { name: "Dosya seç" })).toBeDisabled()
})
test("progress is a named progressbar; done and error are said in words", async () => {
  const onRetry = vi.fn()
  await render(<Example initial={files} onRetry={onRetry} />)
  await expect.element(page.getByRole("progressbar", { name: "sözleşme.pdf" })).toHaveAttribute("aria-valuenow", "40")
  const [uploading, done, failed] = page.getByRole("listitem").elements()
  expect(uploading!.textContent).toContain("1,2 MB")
  expect(done!.textContent).toContain("Yüklendi")
  expect(failed!.textContent).toContain("Yüklenemedi")
  expect(failed!.textContent).toContain("Bağlantı koptu.")
  expect(page.getByRole("button", { name: "Yeniden dene" }).elements()).toHaveLength(1)
  await page.getByRole("button", { name: "Yeniden dene" }).click()
  expect(onRetry).toHaveBeenCalledOnce()
})
test("a row keeps its height from waiting to done", async () => {
  const one = (file: UploadFile) => (
    <FileUpload onSelect={() => {}}>
      <FileUploadList aria-label="Dosyalar">
        <FileUploadItem file={file} statusLabel="x" locale="tr" removeLabel="Kaldır" onRemove={() => {}} />
      </FileUploadList>
    </FileUpload>
  )
  const screen = await render(one({ ...files[1]!, status: "waiting" }))
  const height = () => page.getByRole("listitem").element().getBoundingClientRect().height
  const before = height()
  for (const status of ["uploading", "done"] as const) {
    await screen.rerender(one({ ...files[1]!, status, progress: 10 }))
    expect(height()).toBe(before)
  }
})
test("a failed file leaves its text the room, on a small screen too", async () => {
  await page.viewport(375, 700)
  await render(<Example initial={[files[2]!]} onRetry={() => {}} />)
  expect(
    document.querySelector("[data-slot=file-upload-name]")!.parentElement!.getBoundingClientRect().width,
  ).toBeGreaterThan(180)
})
test("removing a file moves the focus to the next one, or to the trigger", async () => {
  await render(<Example initial={files.slice(0, 2)} />)
  await page.getByRole("button", { name: "sözleşme.pdf dosyasını kaldır" }).click()
  expect(document.activeElement).toBe(page.getByRole("button", { name: "logo.png dosyasını kaldır" }).element())
  await userEvent.keyboard("{Enter}")
  expect(document.activeElement).toBe(page.getByRole("button", { name: "Dosya seç" }).element())
})
test("a long file name keeps its extension visible", async () => {
  await page.viewport(375, 700)
  const name = `${"değerlendirme-".repeat(8)}.pdf`
  await render(<Example initial={[{ ...files[1]!, name }]} />)
  const shown = document.querySelector<HTMLElement>("[data-slot=file-upload-name]")!
  expect(shown.textContent).toBe(name)
  const end = shown.lastElementChild!.getBoundingClientRect()
  expect(shown.lastElementChild!.textContent).toBe(".pdf")
  expect(end.right).toBeLessThanOrEqual(shown.getBoundingClientRect().right + 1)
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(375)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(<Example initial={files} onRetry={() => {}} />)
  await expectNoAxeViolations(screen.container)
})

/** One dot. */
const dot =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
const onPicture = vi.fn()
const one = (
  props: Partial<FileUploadPictureProps> = {},
  upload: Partial<React.ComponentProps<typeof FileUpload>> = {},
) => (
  <main>
    <FileUpload accept="image/*" maxFiles={1} onSelect={onPicture} {...upload}>
      <FileUploadPicture
        label="Botun resmi"
        fallback={<span>B</span>}
        chooseLabel="Resim seç"
        changeLabel="Değiştir"
        removeLabel="Kaldır"
        onRemove={() => {}}
        brokenLabel="Bu resim açılamadı."
        hint="En çok 5 MB"
        {...props}
      />
    </FileUpload>
  </main>
)
const group = () => page.getByRole("group", { name: "Botun resmi" })
const press = (name: string) => page.getByRole("button", { name })
afterEach(() => onPicture.mockClear())

test("a picture that is chosen, dropped or pasted goes to the app", async () => {
  await render(one())
  await userEvent.upload(input(), file("a.png", "image/png"))
  const items = (name: string) => {
    const data = new DataTransfer()
    data.items.add(file(name, "image/png"))
    return data
  }
  const send = (event: Event) => group().element().dispatchEvent(event)
  send(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: items("b.png") }))
  send(new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: items("c.png") }))
  expect(onPicture.mock.calls.map(([files]) => names(files))).toEqual([["a.png"], ["b.png"], ["c.png"]])
  // Text that is pasted is left alone.
  const text = new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: new DataTransfer() })
  send(text)
  expect(text.defaultPrevented).toBe(false)
})
test("a picture is shown over what stood there, and only then it can be removed", async () => {
  const onRemove = vi.fn()
  const screen = await render(one({ onRemove }))
  await expect.element(press("Resim seç")).toBeVisible()
  expect(document.querySelector("[inert]")).toHaveTextContent("Kaldır")
  await screen.rerender(one({ onRemove, src: dot }))
  await expect.poll(() => getComputedStyle(group().element().querySelector("img")!).opacity).toBe("1")
  await expect.element(press("Değiştir")).toBeVisible()
  await press("Kaldır").click()
  expect(onRemove).toHaveBeenCalledOnce()
  await expect.element(press("Değiştir")).toHaveFocus()
})
test("a picture that cannot be read says so, and the face from before is there again", async () => {
  const screen = await render(one({ src: dot }))
  await screen.rerender(one({ src: "data:image/png;base64,AAAA" }))
  await expect.element(page.getByRole("alert")).toHaveTextContent("Bu resim açılamadı.")
  await expect.element(press("Resim seç")).toBeVisible()
  await screen.rerender(one({ src: dot }))
  await expect.element(page.getByRole("alert")).not.toBeInTheDocument()
  await expect.element(page.getByText("En çok 5 MB")).toBeVisible()
})
test("an error of the app takes the place of the hint, and a disabled one takes nothing", async () => {
  const screen = await render(one({ error: "Yalnızca resim." }))
  await expect.element(page.getByRole("alert")).toHaveTextContent("Yalnızca resim.")
  await screen.rerender(one({ src: dot }, { disabled: true }))
  const data = new DataTransfer()
  data.items.add(file("a.png", "image/png"))
  group()
    .element()
    .dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: data }))
  expect(onPicture).not.toHaveBeenCalled()
  await expect.element(press("Kaldır")).toBeDisabled()
})
test.each(["light", "dark"])("a picture has no accessibility problems in %s", async (theme) => {
  setTheme(theme)
  await render(one({ src: dot, error: "Yalnızca resim." }))
  await settle()
  await expectNoAxeViolations(document.body)
  setTheme("light")
})
