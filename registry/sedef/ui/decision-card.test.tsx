import * as React from "react"
import { expect, onTestFinished, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Avatar, AvatarFallback } from "./avatar"
import {
  DecisionActions,
  DecisionAgent,
  DecisionCard,
  DecisionChange,
  DecisionChanges,
  DecisionContent,
  DecisionDetails,
  DecisionFact,
  DecisionFacts,
  DecisionItem,
  DecisionNote,
  DecisionOptions,
  DecisionOutcome,
  DecisionPicture,
  DecisionQueue,
  DecisionReason,
  DecisionScope,
  type DecisionState,
  DecisionTitle,
} from "./decision-card"

const done = (state: DecisionState) => state !== "waiting" && state !== "sending"
interface CardProps {
  state?: DecisionState
  title?: string
  onConfirm?: () => void | Promise<void>
  onDecline?: () => void
}
const Card = ({
  state = "waiting",
  title = "Vadeyi değiştir",
  onConfirm = () => {},
  onDecline = () => {},
}: CardProps) => (
  <DecisionCard kind="approve" state={state}>
    <DecisionTitle>{title}</DecisionTitle>
    <DecisionReason>Sözleşmede 45 gün yazıyor.</DecisionReason>
    <DecisionChanges>
      <p>Vade: 30 gün → 45 gün</p>
    </DecisionChanges>
    <DecisionActions confirmLabel="Onayla" onConfirm={onConfirm} declineLabel="Reddet" onDecline={onDecline} />
    {done(state) && <DecisionOutcome>Sonuç: {state}</DecisionOutcome>}
  </DecisionCard>
)
/** Decides for itself, as an app would. */
function LiveCard({ title }: { title: string }) {
  const [state, setState] = React.useState<DecisionState>("waiting")
  return (
    <Card title={title} state={state} onConfirm={() => setState("approved")} onDecline={() => setState("declined")} />
  )
}
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const button = (name: string) => page.getByRole("button", { name, exact: true })
const height = () => slot("decision-card").getBoundingClientRect().height

test("a double click sends one decision", async () => {
  const onConfirm = vi.fn(() => {})
  await render(<Card onConfirm={onConfirm} />)
  await button("Onayla").dblClick()
  expect(onConfirm).toHaveBeenCalledOnce()
})
test("confirming and declining at once sends the first only", async () => {
  const [onConfirm, onDecline] = [vi.fn(() => new Promise<void>(() => {})), vi.fn()]
  await render(<Card onConfirm={onConfirm} onDecline={onDecline} />)
  const [confirm, decline] = [button("Onayla").element() as HTMLElement, button("Reddet").element() as HTMLElement]
  confirm.click()
  decline.click()
  expect(onConfirm).toHaveBeenCalledOnce()
  expect(onDecline).not.toHaveBeenCalled()
  await expect.element(button("Onayla")).toHaveAttribute("aria-busy", "true")
})
test("a rejected promise lets the person decide again", async () => {
  const report = vi.spyOn(console, "error").mockImplementation(() => {})
  const onConfirm = vi.fn(() => Promise.reject(new Error("offline")))
  await render(<Card onConfirm={onConfirm} />)
  await button("Onayla").click()
  await expect.element(button("Onayla")).not.toHaveAttribute("aria-busy")
  await expect.element(button("Onayla")).toBeEnabled()
  await button("Onayla").click()
  expect(onConfirm).toHaveBeenCalledTimes(2)
  await expect.poll(() => report.mock.calls.length).toBe(2)
  report.mockRestore()
})
test("failed says what happened, and leaves the buttons in reach", async () => {
  await render(<Card state="failed" />)
  await expect.element(page.getByRole("status")).toHaveTextContent("Sonuç: failed")
  await expect.element(button("Onayla")).toBeEnabled()
  expect(slot("decision-outcome").getBoundingClientRect().bottom).toBeLessThanOrEqual(
    slot("decision-actions").getBoundingClientRect().top,
  )
})
test("the card does not take the focus when it arrives", async () => {
  const screen = await render(<input aria-label="Mesaj" />)
  await page.getByRole("textbox").click()
  await screen.rerender(
    <>
      <input aria-label="Mesaj" />
      <Card />
    </>,
  )
  expect(document.activeElement).toBe(page.getByRole("textbox").element())
  expect(document.querySelector("[autofocus]")).toBeNull()
})
test("the card is a group named by its title", async () => {
  await render(<Card />)
  await expect.element(page.getByRole("group", { name: "Vadeyi değiştir" })).toBeVisible()
  await expect.element(page.getByRole("heading", { level: 3 })).toHaveTextContent("Vadeyi değiştir")
})
test.each(["approved", "declined", "answered", "expired"] as const)(
  "the outcome of %s takes the place of the actions without changing the height",
  async (state) => {
    const screen = await render(<Card />)
    const before = height()
    await screen.rerender(<Card state={state} />)
    expect(height()).toBe(before)
    await settle()
    expect(height()).toBe(before)
    await expect.element(page.getByText(`Sonuç: ${state}`)).toBeVisible()
    expect(getComputedStyle(slot("decision-actions")).visibility).toBe("hidden")
  },
)
test("after a decision the focus moves to the title of the next waiting card", async () => {
  await render(
    <DecisionQueue
      decisions={["A", "B", "C"].map((id) => ({ id, state: "waiting" as const }))}
      renderDecision={(id) => <LiveCard title={id} />}
      renderGroup={() => null}
      openLabel={String}
      separateLabel="Ayır"
    />,
  )
  const confirm = (index: number) => page.getByRole("button", { name: "Onayla" }).nth(index)
  await confirm(1).click()
  await expect.poll(() => document.activeElement?.textContent).toBe("C")
  await page.getByRole("group", { name: "C", exact: true }).getByRole("button", { name: "Onayla" }).click()
  await expect.poll(() => document.activeElement?.textContent).toBe("A")
  await page.getByRole("group", { name: "A", exact: true }).getByRole("button", { name: "Reddet" }).click()
  // Nothing is left, so it stays with the result.
  await expect.poll(() => document.activeElement?.textContent).toBe("A")
})
test("a decision made elsewhere leaves the focus alone", async () => {
  const example = (state: DecisionState) => (
    <>
      <input aria-label="Mesaj" />
      <Card state={state} />
      <Card title="Sonraki" />
    </>
  )
  const screen = await render(example("waiting"))
  await page.getByRole("textbox").click()
  await screen.rerender(example("approved"))
  await settle()
  expect(document.activeElement).toBe(page.getByRole("textbox").element())
})

function Scoped() {
  const [checked, setChecked] = React.useState(false)
  return (
    <DecisionCard kind="approve" state="waiting">
      <DecisionTitle>Gönder</DecisionTitle>
      <DecisionScope checked={checked} onCheckedChange={setChecked} undo="Ayarlardan geri alabilirsiniz.">
        Bu konuşmada bir daha sorma
      </DecisionScope>
    </DecisionCard>
  )
}
test("while the scope is on, how to undo it is shown beside it, and nothing moves", async () => {
  await page.viewport(1000, 700)
  await render(<Scoped />)
  const scope = page.getByRole("checkbox", { name: "Bu konuşmada bir daha sorma" })
  await expect.element(scope).not.toBeChecked()
  await expect.element(page.getByText("Ayarlardan geri alabilirsiniz.")).not.toBeVisible()
  const before = height()
  await page.getByText("Bu konuşmada bir daha sorma").click()
  await expect.element(scope).toBeChecked()
  await expect.element(page.getByText("Ayarlardan geri alabilirsiniz.")).toBeVisible()
  await expect.element(scope).toHaveAccessibleDescription("Ayarlardan geri alabilirsiniz.")
  await settle()
  expect(height()).toBe(before)
  await page.viewport(1280, 720)
})

const options = [
  { value: "tr", label: "Türkçe", description: "Bütün müşteriler" },
  { value: "en", label: "İngilizce" },
]
function Question({ multiple, onChange = () => {} }: { multiple?: boolean; onChange?: (value: string[]) => void }) {
  const [value, setValue] = React.useState(["tr"])
  return (
    <DecisionCard kind="choose" state="waiting">
      <DecisionTitle>Hangi dilde yazayım?</DecisionTitle>
      <DecisionOptions
        multiple={multiple}
        options={options}
        value={value}
        onValueChange={(next) => {
          setValue(next)
          onChange(next)
        }}
      />
    </DecisionCard>
  )
}
test("options are a radio group named by the title", async () => {
  const onChange = vi.fn()
  await render(<Question onChange={onChange} />)
  await expect.element(page.getByRole("radiogroup", { name: "Hangi dilde yazayım?" })).toBeVisible()
  await expect
    .element(page.getByRole("radio", { name: "Türkçe", exact: true }))
    .toHaveAccessibleDescription("Bütün müşteriler")
  await page.getByText("İngilizce").click()
  expect(onChange).toHaveBeenLastCalledWith(["en"])
  await expect.element(page.getByRole("radio", { name: "İngilizce" })).toBeChecked()
})
test("with multiple they are checkboxes", async () => {
  const onChange = vi.fn()
  await render(<Question multiple onChange={onChange} />)
  await page.getByText("İngilizce").click()
  expect(onChange).toHaveBeenLastCalledWith(["tr", "en"])
  await page.getByText("Türkçe").click()
  expect(onChange).toHaveBeenLastCalledWith(["en"])
})
test("options cannot change after the decision", async () => {
  await render(
    <DecisionCard kind="choose" state="answered">
      <DecisionTitle>Dil</DecisionTitle>
      <DecisionOptions options={options} value={["tr"]} onValueChange={() => {}} />
    </DecisionCard>,
  )
  await expect.element(page.getByRole("radio", { name: "İngilizce" })).toBeDisabled()
})
test("the mark is on only while waiting", async () => {
  const screen = await render(<Card />)
  expect(slot("decision-card").dataset.agentMark).toBe("on")
  await screen.rerender(<Card state="approved" />)
  expect(slot("decision-card").dataset.agentMark).toBe("off")
})

const Queue = ({ ids, state = "waiting" }: { ids: string[]; state?: DecisionState }) => (
  <DecisionQueue
    decisions={[{ id: "tek", state }, ...ids.map((id) => ({ id, state, groupKey: "vade" }))]}
    renderDecision={(id) => <Card title={`Karar ${id}`} state={state} />}
    renderGroup={(group) => <Card title={`${group.length} benzer karar`} state={state} />}
    openLabel={(count) => `${count} kararı göster`}
    separateLabel="Ayır"
  />
)
const titles = () => [...document.querySelectorAll("[data-slot=decision-title]")].map((title) => title.textContent)

test("cards with the same key become one; opening shows each of them", async () => {
  await render(<Queue ids={["1", "2", "3"]} />)
  expect(titles()).toEqual(["Karar tek", "3 benzer karar"])
  await button("3 kararı göster").click()
  await expect.poll(titles).toEqual(["Karar tek", "3 benzer karar", "Karar 1", "Karar 2", "Karar 3"])
})
test("one can be separated, and gets the focus", async () => {
  await render(<Queue ids={["1", "2", "3"]} />)
  await button("3 kararı göster").click()
  await page.getByRole("button", { name: "Ayır" }).nth(1).click()
  await expect.poll(titles).toEqual(["Karar tek", "2 benzer karar", "Karar 1", "Karar 3", "Karar 2"])
  await expect.poll(() => document.activeElement?.textContent).toBe("Karar 2")
})
test("separating the last but one ends the group", async () => {
  await render(<Queue ids={["1", "2"]} />)
  await button("2 kararı göster").click()
  await page.getByRole("button", { name: "Ayır" }).first().click()
  await expect.poll(titles).toEqual(["Karar tek", "Karar 1", "Karar 2"])
  expect(page.getByRole("button", { name: /kararı göster/ }).elements()).toHaveLength(0)
})
test("a group of one is a plain card", async () => {
  await render(<Queue ids={["1"]} />)
  expect(titles()).toEqual(["Karar tek", "Karar 1"])
})
test("the buttons to separate say which card they mean", async () => {
  await render(<Queue ids={["1", "2"]} />)
  await button("2 kararı göster").click()
  await expect.element(page.getByRole("button", { name: "Ayır" }).first()).toHaveAccessibleDescription("Karar 1")
})
test("a new card in the queue pushes the others smoothly down and leaves the focus alone", async () => {
  const screen = await render(<Queue ids={["1"]} />)
  const first = page.getByRole("button", { name: "Onayla" }).first().element() as HTMLElement
  first.focus()
  await screen.rerender(<Queue ids={["1", "2"]} />)
  expect(document.activeElement).toBe(first)
})
test("works with the keyboard", async () => {
  const onDecline = vi.fn()
  await render(<Card onDecline={onDecline} />)
  await userEvent.keyboard("{Tab}{Enter}")
  expect(onDecline).toHaveBeenCalledOnce()
})
test("fits a small screen", async () => {
  await render(
    <div style={{ width: 300 }}>
      <Queue ids={["1", "2"]} />
    </div>,
  )
  await button("2 kararı göster").click()
  await settle()
  const box = slot("decision-queue")
  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
})
/** Decides as an app would, and writes down what the card of the group decided about. */
function LiveQueue({ start = {}, asked }: { start?: Record<string, DecisionState>; asked: string[][] }) {
  const [states, setStates] = React.useState<Record<string, DecisionState>>({
    1: "waiting",
    2: "waiting",
    3: "waiting",
    ...start,
  })
  const set = (ids: string[], state: DecisionState) =>
    setStates((old) => ({ ...old, ...Object.fromEntries(ids.map((id) => [id, state])) }))
  const card = (title: string, ids: string[]) => (
    <Card
      title={title}
      state={states[ids[0]!]}
      onConfirm={() => {
        asked.push(ids)
        set(ids, "approved")
      }}
      onDecline={() => set(ids, "declined")}
    />
  )
  return (
    <DecisionQueue
      decisions={Object.entries(states).map(([id, state]) => ({ id, state, groupKey: "vade" }))}
      renderDecision={(id) => card(`Karar ${id}`, [id])}
      renderGroup={(ids) => card(`${ids.length} benzer karar`, ids)}
      openLabel={(count) => `${count} kararı göster`}
      separateLabel="Ayır"
    />
  )
}
const inCard = (title: string) => page.getByRole("group", { name: title, exact: true })
test("a group never decides about what a person has already decided in it", async () => {
  const asked: string[][] = []
  await render(<LiveQueue asked={asked} />)
  await button("3 kararı göster").click()
  await inCard("Karar 2").getByRole("button", { name: "Reddet" }).click()
  await expect.poll(titles).toEqual(["2 benzer karar", "Karar 1", "Karar 2", "Karar 3"])
  expect(document.querySelector<HTMLElement>("[data-slot=decision-card]")!.dataset.state).toBe("waiting")
  await inCard("2 benzer karar").getByRole("button", { name: "Onayla" }).click()
  await expect.poll(() => asked).toEqual([["1", "3"]])
  // The result is about the two it decided, not about the one that was declined.
  await expect.element(inCard("2 benzer karar").getByText("Sonuç: approved")).toBeVisible()
  await expect.element(inCard("Karar 2").getByText("Sonuç: declined")).toBeVisible()
})
test("what failed goes back to its group", async () => {
  const asked: string[][] = []
  await render(<LiveQueue asked={asked} start={{ 1: "approved", 2: "failed", 3: "failed" }} />)
  expect(titles()).toEqual(["2 benzer karar"])
  await button("Onayla").click()
  expect(asked).toEqual([["2", "3"]])
})
test("a group whose decisions are on their way still stands for all of them", async () => {
  await render(<Queue ids={["1", "2", "3"]} state="sending" />)
  expect(titles()).toEqual(["Karar tek", "3 benzer karar"])
})
test("while the answer is missing, confirming says why and sends nothing", async () => {
  const onConfirm = vi.fn()
  const onDecline = vi.fn()
  const example = (blockedReason?: string) => (
    <DecisionCard kind="choose" state="waiting">
      <DecisionTitle>Hangi dilde yazayım?</DecisionTitle>
      <DecisionActions
        confirmLabel="Kullan"
        onConfirm={onConfirm}
        blockedReason={blockedReason}
        declineLabel="Vazgeç"
        onDecline={onDecline}
      />
    </DecisionCard>
  )
  const screen = await render(example("Önce bir dil seçin."))
  await expect.element(button("Kullan")).toHaveAccessibleDescription("Önce bir dil seçin.")
  await button("Kullan").click({ force: true })
  await expect.element(page.getByRole("dialog").getByText("Önce bir dil seçin.")).toBeVisible()
  expect(onConfirm).not.toHaveBeenCalled()
  await userEvent.keyboard("{Escape}")
  await button("Vazgeç").click()
  expect(onDecline).toHaveBeenCalledOnce()
  await screen.rerender(example())
  await settle()
  await button("Kullan").click()
  expect(onConfirm).toHaveBeenCalledOnce()
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(
    <>
      <h2>Kararlar</h2>
      <Queue ids={["1", "2"]} />
      <Question />
      <Question multiple />
      <Scoped />
      <Card state="failed" />
      <Card state="approved" />
    </>,
  )
  await button("2 kararı göster").click()
  await settle()
  await expectNoAxeViolations(screen.container)
})

test("the surfaces of a card have a fill and no line around them", async () => {
  await render(
    <DecisionCard kind="approve" state="waiting">
      <DecisionAgent aside="2 dakika önce">Tahsilat ajanı</DecisionAgent>
      <DecisionTitle>Gönder</DecisionTitle>
      <DecisionChanges>
        <DecisionChange aside="3">Bütün müşterilere e-posta gider</DecisionChange>
      </DecisionChanges>
      <DecisionActions confirmLabel="Onayla" onConfirm={() => {}} declineLabel="Reddet" onDecline={() => {}} />
    </DecisionCard>,
  )
  for (const name of ["decision-card"]) {
    const { borderTopWidth, backgroundColor, backgroundImage, boxShadow } = getComputedStyle(slot(name))
    expect([borderTopWidth, backgroundImage]).toEqual(["0px", "none"])
    expect(backgroundColor).not.toBe("rgba(0, 0, 0, 0)")
    expect(boxShadow).not.toMatch(/ 0px 0px 0px 1px/)
  }
})
test("options stay inside the card", async () => {
  await render(
    <div style={{ width: 300 }}>
      <Question />
    </div>,
  )
  expect(slot("decision-options").getBoundingClientRect().right).toBeLessThan(
    slot("decision-card").getBoundingClientRect().right,
  )
})
test("a hint belongs to the description of its option", async () => {
  await render(
    <DecisionCard kind="choose" state="waiting">
      <DecisionTitle>Dil</DecisionTitle>
      <DecisionOptions
        options={[{ value: "tr", label: "Türkçe", description: "Bütün müşteriler", hint: "Önerilen" }]}
        value={["tr"]}
        onValueChange={() => {}}
      />
    </DecisionCard>,
  )
  await expect
    .element(page.getByRole("radio", { name: "Türkçe", exact: true }))
    .toHaveAccessibleDescription("Önerilen Bütün müşteriler")
})

const Email = ({ text, code, state = "waiting" }: { text: string; code?: boolean; state?: DecisionState }) => (
  <main className="w-80 bg-background p-4">
    <DecisionCard kind="approve" state={state}>
      <DecisionTitle level={2}>Göndereyim mi?</DecisionTitle>
      <DecisionContent label="E-posta" code={code} moreLabel="Devamı">
        {text}
      </DecisionContent>
      <DecisionActions confirmLabel="Gönder" onConfirm={() => {}} declineLabel="Gönderme" onDecline={() => {}} />
      <DecisionOutcome>Gönderildi</DecisionOutcome>
    </DecisionCard>
  </main>
)
const content = () => page.getByRole("region", { name: "E-posta" })
const lines = (count: number) => Array.from({ length: count }, (_, index) => `Satır ${index + 1}`).join("\n")

test("what will be sent stands there as it is, and never as HTML or a link", async () => {
  const text = "Merhaba <b>Selin</b>,\n\nhttps://example.com/x  iki boşluk\n<img src=x onerror=alert(1)>"
  await render(<Email text={text} />)
  expect(content().element().textContent).toBe(text)
  expect(content().element().querySelectorAll("a, b, img")).toHaveLength(0)
  expect(getComputedStyle(content().element().firstElementChild!).whiteSpace).toBe("pre-wrap")
  expect(slot("decision-more").inert).toBe(true)
})
test("a long text keeps its place, says that it goes on, and is read to the end with the keyboard", async () => {
  await render(<Email text={lines(200)} />)
  expect(slot("decision-content").getBoundingClientRect().height).toBeLessThan(320)
  expect(slot("decision-more").inert).toBe(false)
  await userEvent.keyboard("{Tab}")
  expect(document.activeElement).toBe(content().element())
  await userEvent.keyboard("{End}")
  await expect.poll(() => slot("decision-more").inert).toBe(true)
})
test("the button goes on by a page, and at the end the focus stays in the text", async () => {
  await render(<Email text={lines(16)} />)
  ;(slot("decision-more") as HTMLButtonElement).focus()
  await userEvent.keyboard("{Enter}")
  await expect.poll(() => slot("decision-more").inert).toBe(true)
  expect(document.activeElement).toBe(content().element())
})
test("characters that hide or turn around others are spelled out", async () => {
  await render(<Email code text={"rm notlar\u202egpj.exe\u200b\rtamam\r\nson"} />)
  expect([...document.querySelectorAll("[data-slot=decision-unseen]")].map((one) => one.textContent)).toEqual([
    "U+202E",
    "U+200B",
    "U+000D",
  ])
})
test("a decided card still shows what was sent", async () => {
  await render(<Email text="Merhaba" state="approved" />)
  await expect.element(content()).toBeVisible()
})

const drawing = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800"><rect width="100%" height="100%" fill="teal"/></svg>')}`
const Screen = ({ src }: { src?: string }) => (
  <main className="w-80 bg-background p-4">
    <DecisionCard kind="approve" state="waiting">
      <DecisionTitle level={2}>Göndereyim mi?</DecisionTitle>
      <DecisionPicture
        src={src}
        alt="Botun ekranı"
        openLabel="Büyüt"
        closeLabel="Kapat"
        missingLabel="Resim yüklenemedi"
      />
      <DecisionContent label="E-posta" moreLabel="Devamı">
        Merhaba
      </DecisionContent>
      <DecisionActions confirmLabel="Gönder" onConfirm={() => {}} />
    </DecisionCard>
  </main>
)
test("the screen keeps its shape, and a click makes it large enough to read", async () => {
  await render(<Screen src={drawing} />)
  const small = page.getByRole("button", { name: "Botun ekranı Büyüt" })
  const box = small.element().getBoundingClientRect()
  expect(box.width / box.height).toBeCloseTo(1.6, 1)
  await small.click()
  await settle()
  await expect.element(page.getByRole("dialog", { name: "Botun ekranı" })).toBeVisible()
  const large = page.getByRole("dialog").element().querySelector("img")!
  expect(large.offsetWidth).toBeGreaterThanOrEqual(960)
  await userEvent.keyboard("{Escape}")
  await expect.poll(() => document.activeElement).toBe(small.element())
})
test("without a picture the card is whole, and a broken one says so", async () => {
  const screen = await render(<Screen />)
  expect(slot("decision-picture")).toBeNull()
  await screen.rerender(<Screen src="data:image/png;base64,AAAA" />)
  await expect.element(page.getByText("Resim yüklenemedi")).toBeVisible()
  expect(slot("decision-picture").querySelector("img")).toBeNull()
})
test.each(["light", "dark"])("content and picture are accessible in %s theme", async (theme) => {
  setTheme(theme)
  await render(<Screen src={drawing} />)
  await settle()
  await expectNoAxeViolations(document.body)
})
test.each(["light", "dark"])("spelled out characters can be read in %s theme", async (theme) => {
  setTheme(theme)
  await render(
    <>
      <Email code text={"rm notlar\u202egpj.exe\u200b"} />
      <Email text={"Merhaba\u200b"} state="approved" />
    </>,
  )
  await settle()
  expect(document.querySelectorAll("[data-slot=decision-unseen]")).toHaveLength(3)
  await expectNoAxeViolations(document.body)
})

test("an agent asks with its own face, which steps back once it is decided", async () => {
  const example = (state: DecisionState) => (
    <DecisionCard kind="approve" state={state}>
      <DecisionAgent
        face={
          <Avatar kind="agent" tone="sea" cut={2} size="sm">
            <AvatarFallback>Ma</AvatarFallback>
          </Avatar>
        }
      >
        Masa
      </DecisionAgent>
      <DecisionTitle>Gönderilsin mi?</DecisionTitle>
    </DecisionCard>
  )
  const screen = await render(example("waiting"))
  const face = () => slot("decision-agent").firstElementChild!
  expect(slot("avatar").dataset.tone).toBe("sea")
  expect(slot("decision-agent").querySelector("svg")).toBeNull()
  expect(getComputedStyle(face()).opacity).toBe("1")
  await screen.rerender(example("approved"))
  await settle()
  expect(getComputedStyle(face()).opacity).toBe("0.6")
})

test("the chosen answer lies on the plate, and nothing dims it", async () => {
  for (const theme of ["light", "dark"]) {
    setTheme(theme)
    const { unmount } = await render(<Question />)
    await settle()
    const chosen = document.querySelector<HTMLElement>("[data-slot=decision-options] [role=radio][data-checked]")!
    // It covers the whole row, so any fill of its own would lie over the plate.
    expect(getComputedStyle(chosen).backgroundColor, theme).toBe("rgba(0, 0, 0, 0)")
    const plate = document.querySelector<HTMLElement>("[data-slot=decision-options] > [data-under]")!
    expect(plate.hasAttribute("data-on"), theme).toBe(true)
    expect(getComputedStyle(plate).boxShadow, theme).not.toBe("none")
    await unmount()
  }
  setTheme("light")
})

/** A small picture that is always there. */
const thermos =
  "data:image/svg+xml," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8"/></svg>')
interface OrderProps {
  state?: DecisionState
  picture?: string
  onConfirm?: () => void
}
const Order = ({ state = "waiting", picture = thermos, onConfirm = () => {} }: OrderProps) => (
  <DecisionCard kind="approve" state={state} compact openLabel="Kartı aç" closeLabel="Kartı kapat">
    <DecisionAgent topic="Alışveriş" topicIcon={<svg data-testid="topic" />}>
      Desk
    </DecisionAgent>
    <DecisionTitle>Siparişi vereyim mi?</DecisionTitle>
    <DecisionItem picture={picture} icon={<svg data-testid="instead" />} detail="Beyaz, 710 ml">
      Termos
    </DecisionItem>
    <DecisionFacts>
      <DecisionFact name="Toplam" strong>
        1.761,57 TL
      </DecisionFact>
      <DecisionFact name="Teslimat">Yarın</DecisionFact>
    </DecisionFacts>
    <DecisionNote>Bu sipariş geri alınamaz.</DecisionNote>
    <DecisionDetails source="magaza.ornek.com.tr" label="Ayrıntılar" closeLabel="Kapat">
      <p>Formun tamamı</p>
    </DecisionDetails>
    <DecisionActions
      large
      danger
      confirmLabel="Siparişi ver"
      onConfirm={onConfirm}
      declineLabel="Vazgeç"
      onDecline={onConfirm}
    />
    <DecisionOutcome aside="Termos" time="14.02">
      {state === "waiting" ? null : "Sipariş verildi"}
    </DecisionOutcome>
  </DecisionCard>
)
function LiveOrder() {
  const [state, setState] = React.useState<DecisionState>("waiting")
  return <Order state={state} onConfirm={() => setState("approved")} />
}

test("a compact card becomes one line once it is decided, and keeps the focus", async () => {
  await render(<LiveOrder />)
  const before = height()
  await button("Siparişi ver").click()
  await settle()
  expect(height()).toBeLessThan(before / 3)
  await expect.element(page.getByText("Sipariş verildi")).toBeVisible()
  await expect.element(page.getByText("14.02")).toBeVisible()
  await expect.element(page.getByText("Beyaz, 710 ml")).not.toBeVisible()
  // The card still has its name.
  await expect.element(page.getByRole("group", { name: "Siparişi vereyim mi?" })).toBeVisible()
  const line = button("Kartı aç")
  await expect.element(line).toHaveFocus()
  await expect.element(line).toHaveAccessibleDescription("Siparişi vereyim mi?")
})
test("a picture in a folded card is loaded once the card is opened", async () => {
  // Nobody has this address. Asking for it is enough to see it.
  const picture = `${location.origin}/thermos-${crypto.randomUUID()}.png`
  const isAsked = () => performance.getEntriesByName(picture).length > 0
  await render(<Order state="approved" picture={picture} />)
  await settle()
  await new Promise((done) => setTimeout(done, 300))
  expect(isAsked()).toBe(false)
  await button("Kartı aç").click()
  await expect.poll(isAsked).toBe(true)
})
test("the line opens the card below it, stays in its place and closes it again", async () => {
  await render(<Order state="approved" />)
  await settle()
  const mark = () => slot("decision-outcome").getBoundingClientRect()
  const [folded, place] = [height(), mark()]
  await button("Kartı aç").click()
  await settle()
  expect(height()).toBeGreaterThan(folded * 3)
  expect(mark().top).toBeCloseTo(place.top, 0)
  expect(mark().left).toBeCloseTo(place.left, 0)
  await expect.element(page.getByText("Beyaz, 710 ml")).toBeVisible()
  await expect.element(page.getByRole("button", { name: "Siparişi ver" })).not.toBeInTheDocument()
  await expect.element(button("Kartı kapat")).toHaveAttribute("aria-expanded", "true")
  await userEvent.keyboard("{Enter}")
  await settle()
  expect(height()).toBeCloseTo(folded, 0)
  await expect.element(button("Kartı aç")).toHaveFocus()
})
test("it glides to its line, and nothing looks out of it meanwhile", async () => {
  await render(<LiveOrder />)
  const before = height()
  slot("decision-actions").querySelectorAll("button")[1]!.click()
  await new Promise((done) => setTimeout(done, 60))
  expect(height()).toBeLessThan(before)
  expect(height()).toBeGreaterThan(before / 4)
  expect(getComputedStyle(slot("decision-card")).overflow).toBe("clip")
})
test("what failed is no line, because the person can try again", async () => {
  await render(<Order state="failed" />)
  await expect.element(button("Siparişi ver")).toBeVisible()
  await expect.element(button("Kartı aç")).not.toBeInTheDocument()
})
test("the details stay open when the decision comes from elsewhere, and give the focus to the line", async () => {
  const screen = await render(<Order />)
  await page.getByRole("button", { name: /Ayrıntılar/ }).click()
  await expect.element(page.getByRole("dialog", { name: "Ayrıntılar" })).toBeVisible()
  await screen.rerender(<Order state="approved" />)
  await settle()
  await expect.element(page.getByText("Formun tamamı")).toBeVisible()
  await button("Kapat").click()
  await expect.element(button("Kartı aç")).toHaveFocus()
})
test("a picture that cannot be loaded gives its place to the icon", async () => {
  const screen = await render(<Order />)
  await expect.element(page.getByTestId("instead")).not.toBeInTheDocument()
  const size = slot("decision-item").firstElementChild!.getBoundingClientRect()
  await screen.rerender(<Order picture="data:image/png;base64,AAAA" />)
  await expect.element(page.getByTestId("instead")).toBeInTheDocument()
  const instead = slot("decision-item").firstElementChild!.getBoundingClientRect()
  expect([instead.width, instead.height]).toEqual([size.width, size.height])
})
test("the fact that decides stands last, and a long one stays inside the card", async () => {
  await page.viewport(320, 700)
  await render(
    <DecisionCard kind="approve" state="waiting">
      <DecisionTitle>Göndereyim mi?</DecisionTitle>
      <DecisionFacts>
        <DecisionFact name="Toplam" strong>
          1.761,57 TL
        </DecisionFact>
        <DecisionFact name="Uluslararası-gönderi-takip-numarası-ve-açıklaması">{"9".repeat(60)}</DecisionFact>
      </DecisionFacts>
      <DecisionDetails source={`${"cok-uzun-".repeat(8)}adres.ornek.com`} label="Ayrıntılar" closeLabel="Kapat">
        x
      </DecisionDetails>
    </DecisionCard>,
  )
  const [strong, long] = [...document.querySelectorAll("[data-slot=decision-fact]")].map((one) =>
    one.getBoundingClientRect(),
  )
  expect(strong!.top).toBeGreaterThanOrEqual(long!.bottom)
  const card = slot("decision-card")
  expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth)
  // The end of the address can be read.
  const source = slot("decision-details").querySelector("bdi")!
  expect(source.scrollWidth).toBeLessThanOrEqual(source.clientWidth + 1)
  await page.viewport(1280, 720)
})
test("large buttons stand apart, and the one that confirms is wider", async () => {
  await render(<Order />)
  const [no, yes] = [...slot("decision-actions").querySelectorAll("button")].map((one) => one.getBoundingClientRect())
  expect(yes!.width).toBeGreaterThan(no!.width)
  expect(yes!.left).toBeGreaterThan(no!.right)
  expect(yes!.height).toBeGreaterThanOrEqual(44)
})
test("a hint that has no room beside the words takes none until it is shown", async () => {
  await page.viewport(320, 700)
  const { container } = await render(<Scoped />)
  const label = container.querySelector("[data-slot=decision-scope] label")!
  expect(slot("decision-scope").offsetHeight).toBeCloseTo(label.getBoundingClientRect().height, 0)
  await page.getByText("Bu konuşmada bir daha sorma").click()
  await settle()
  expect(slot("decision-scope").offsetHeight).toBeGreaterThan(label.getBoundingClientRect().height + 10)
  await page.viewport(1280, 720)
})
test.each(["light", "dark"])("the parts of a card in a conversation are accessible in %s", async (theme) => {
  setTheme(theme)
  await render(
    <>
      <Order />
      <Order state="approved" />
      <DecisionContent label="Mesaj" moreLabel="Devamı" bubble>
        Yarın görüşürüz.
      </DecisionContent>
      <DecisionItem date={{ month: "Oca", day: "14" }} detail="10.30">
        Diş hekimi
      </DecisionItem>
      <DecisionItem icon={<svg />} tone="danger">
        Eski dosyalar
      </DecisionItem>
      <DecisionNote tone="danger">Silinen geri gelmez.</DecisionNote>
    </>,
  )
  await button("Kartı aç").click()
  await settle()
  await expectNoAxeViolations(document.body)
})
test("with text twice as large on a phone, every button stays on the card and shows all its words", async () => {
  await page.viewport(360, 800)
  document.documentElement.style.fontSize = "200%"
  onTestFinished(async () => {
    document.documentElement.style.fontSize = ""
    await page.viewport(1024, 768)
  })
  for (const large of [true, false]) {
    const screen = await render(
      <DecisionCard kind="approve" state="waiting">
        <DecisionTitle>Siparişi vereyim mi?</DecisionTitle>
        <DecisionActions
          large={large}
          confirmLabel="Siparişi hemen şimdi ver"
          onConfirm={() => {}}
          declineLabel="Vazgeç"
          onDecline={() => {}}
        />
      </DecisionCard>,
    )
    await settle()
    const edge = document.querySelector("[data-slot=decision-actions]")!.getBoundingClientRect().right
    for (const one of document.querySelectorAll<HTMLElement>("[data-slot=decision-actions] > button")) {
      expect.soft(one.getBoundingClientRect().right, one.textContent).toBeLessThanOrEqual(edge + 0.5)
      expect.soft(one.scrollWidth, one.textContent).toBeLessThanOrEqual(one.clientWidth)
      expect.soft(one.scrollHeight, one.textContent).toBeLessThanOrEqual(one.clientHeight)
    }
    await screen.unmount()
  }
})
