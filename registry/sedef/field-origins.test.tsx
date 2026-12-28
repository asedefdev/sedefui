import * as React from "react"
import { expect, test } from "vitest"
import { render } from "vitest-browser-react"
import { type Proposal, useFieldOrigins } from "./lib/field-origins"

interface Contract extends Record<string, unknown> {
  term: number
  city: string
  note: string
}
const start: Contract = { term: 30, city: "Ankara", note: "" }
const from = (label: string) => ({ source: { label } })
const draft = <V,>(value: V, more: Partial<Proposal<V>> = {}): Proposal<V> => ({
  value,
  ...from("Contract, clause 4"),
  ...more,
})

type Origins = ReturnType<typeof useFieldOrigins<Contract>>
/** A form as an app would write it. `now` always holds what is on the screen. */
async function form({ late = false } = {}) {
  const now = {} as { values: Contract; origins: Origins; set: (values: Contract) => void }
  function Form() {
    const [values, setValues] = React.useState(start)
    const write = (name: keyof Contract, value: unknown) => setValues((old) => ({ ...old, [name]: value }))
    const origins = useFieldOrigins<Contract>({
      values,
      onChange: (name, value) => {
        if (late) setTimeout(() => write(name, value), 30)
        else write(name, value)
      },
    })
    Object.assign(now, { values, origins, set: setValues })
    return null
  }
  const screen = await render(<Form />)
  const act = async <R,>(run: (origins: Origins) => R) => {
    const result = run(now.origins)
    await new Promise((resolve) => setTimeout(resolve, late ? 80 : 20))
    return result
  }
  return { now, act, screen }
}

test("propose writes the value and marks the field as suggested", async () => {
  const { now, act } = await form()
  expect(await act((o) => o.propose("term", draft(45)))).toEqual({ applied: true })
  expect(now.values.term).toBe(45)
  expect(now.origins.entry("term")).toMatchObject({
    state: "suggested",
    previous: 30,
    proposal: { value: 45, source: { label: "Contract, clause 4" } },
  })
  expect(now.origins.pending).toEqual(["term"])
  expect(now.origins.entry("city")).toBeUndefined()
})
test.each([
  ["typed in", (o: Origins) => o.change("term", 60), 60],
  ["accepted", (o: Origins) => o.accept("term"), 45],
  ["reverted", (o: Origins) => o.revert("term"), 30],
])("propose never overwrites a field that a person %s", async (_, decide, kept) => {
  const { now, act } = await form()
  await act((o) => o.propose("term", draft(45)))
  await act(decide)
  expect(await act((o) => o.propose("term", draft(90)))).toEqual({ applied: false, reason: "edited-by-person" })
  expect(now.values.term).toBe(kept)
  expect(now.origins.pending).toEqual([])
})
test("typing and proposing in the same tick keeps what the person typed", async () => {
  const { now, act } = await form()
  expect(
    await act((o) => {
      o.change("city", "İzmir")
      return o.propose("city", draft("Bursa"))
    }),
  ).toEqual({ applied: false, reason: "edited-by-person" })
  expect(now.values.city).toBe("İzmir")
})
test("proposing and typing in the same tick keeps what the person typed", async () => {
  const { now, act } = await form()
  await act((o) => {
    o.propose("city", draft("Bursa"))
    o.change("city", "İzmir")
  })
  expect(now.values.city).toBe("İzmir")
  expect(now.origins.entry("city")!.state).toBe("edited")
})
test("typing before the agent ever came locks the field", async () => {
  const { now, act } = await form()
  await act((o) => o.change("city", "İzmir"))
  expect((await act((o) => o.propose("city", draft("Bursa")))).applied).toBe(false)
  expect(now.values.city).toBe("İzmir")
})
test("a value loaded from a record does not lock it", async () => {
  const { now, act } = await form()
  await act(() => now.set({ ...start, city: "Van" }))
  expect((await act((o) => o.propose("city", draft("Bursa")))).applied).toBe(true)
  expect(now.origins.entry("city")!.previous).toBe("Van")
})
test("a value the app changed without telling counts as edited", async () => {
  const { now, act } = await form()
  await act((o) => o.propose("term", draft(45)))
  await act(() => now.set({ ...now.values, term: 50 }))
  expect(now.origins.entry("term")!.state).toBe("edited")
  expect(now.origins.pending).toEqual([])
  expect((await act((o) => o.propose("term", draft(90)))).applied).toBe(false)
  expect(now.values.term).toBe(50)
})
test("also when the app put the old value back", async () => {
  const { now, act } = await form()
  await act((o) => o.propose("term", draft(45)))
  await act(() => now.set(start))
  expect(now.origins.entry("term")!.state).toBe("edited")
  expect((await act((o) => o.propose("term", draft(90)))).applied).toBe(false)
})
test("a form that writes a little later is not mistaken for a person", async () => {
  const { now, act } = await form({ late: true })
  now.origins.propose("term", draft(45))
  await new Promise((resolve) => setTimeout(resolve, 10))
  expect(now.values.term).toBe(30)
  expect(now.origins.entry("term")!.state).toBe("suggested")
  await act(() => {})
  expect(now.origins.entry("term")!.state).toBe("suggested")
})
/** A form that gives back other values than it was given, as many form libraries do. */
async function changingForm<V>(first: V, store: (value: V) => V) {
  const now = {} as { values: { it: V }; origins: ReturnType<typeof useFieldOrigins<{ it: V }>>; set: (it: V) => void }
  function Form() {
    const [stored, setValues] = React.useState({ it: first })
    const values = { it: Array.isArray(stored.it) ? ([...stored.it] as V) : stored.it }
    const origins = useFieldOrigins<{ it: V }>({ values, onChange: (_, value) => setValues({ it: store(value as V) }) })
    Object.assign(now, { values, origins, set: (it: V) => setValues({ it }) })
    return null
  }
  await render(<Form />)
  const act = async (run: () => unknown) => {
    const result = run()
    await new Promise((resolve) => setTimeout(resolve, 20))
    return result
  }
  return { now, act }
}
test("a form that copies lists does not turn a suggestion into something a person wrote", async () => {
  const { now, act } = await changingForm<string[]>(["a"], (list) => [...list])
  await act(() => now.origins.propose("it", draft(["a", "b"])))
  expect(now.origins.entry("it")!.state).toBe("suggested")
  expect(now.origins.pending).toEqual(["it"])
  expect(await act(() => now.origins.propose("it", draft(["c"])))).toEqual({ applied: true })
  await act(() => now.set(["d"]))
  expect(now.origins.entry("it")!.state).toBe("edited")
})
test("nor does a form that tidies what it is given", async () => {
  const { now, act } = await changingForm("", (text) => text.trim())
  await act(() => now.origins.propose("it", draft("Ada ")))
  expect(now.values.it).toBe("Ada")
  expect(now.origins.entry("it")!.state).toBe("suggested")
  expect(now.origins.pending).toEqual(["it"])
  expect(await act(() => now.origins.propose("it", draft("Grace ")))).toEqual({ applied: true })
  expect(now.origins.entry("it")!.state).toBe("suggested")
  await act(() => now.set("Edsger"))
  expect(now.origins.entry("it")!.state).toBe("edited")
  expect(await act(() => now.origins.propose("it", draft("Alan")))).toMatchObject({ applied: false })
})
test("a refused proposal waits as later; takeLater applies it, and revert then brings back what the person had", async () => {
  const { now, act } = await form()
  await act((o) => o.change("city", "İzmir"))
  await act((o) => o.propose("city", draft("Bursa")))
  expect(now.origins.entry("city")).toMatchObject({ state: "edited", later: { value: "Bursa" } })
  await act((o) => o.takeLater("city"))
  expect(now.values.city).toBe("Bursa")
  expect(now.origins.entry("city")).toMatchObject({ state: "accepted", previous: "İzmir" })
  expect(now.origins.entry("city")!.later).toBeUndefined()
  await act((o) => o.revert("city"))
  expect(now.values.city).toBe("İzmir")
})
test("dismissLater drops it; a proposal that agrees with the person never waits", async () => {
  const { now, act } = await form()
  await act((o) => o.change("city", "İzmir"))
  await act((o) => o.propose("city", draft("Bursa")))
  await act((o) => o.dismissLater("city"))
  expect(now.origins.entry("city")!.later).toBeUndefined()
  expect(now.values.city).toBe("İzmir")
  await act((o) => o.propose("city", draft("İzmir")))
  expect(now.origins.entry("city")!.later).toBeUndefined()
})
test("revert brings back the value from before the first proposal, after two proposals too", async () => {
  const { now, act } = await form()
  await act((o) => o.propose("term", draft(45)))
  expect((await act((o) => o.propose("term", draft(60)))).applied).toBe(true)
  expect(now.values.term).toBe(60)
  await act((o) => o.revert("term"))
  expect(now.values.term).toBe(30)
  expect(now.origins.entry("term")!.state).toBe("reverted")
})
test("acceptRest skips fields that need review", async () => {
  const { now, act } = await form()
  await act((o) => {
    o.propose("term", draft(45))
    o.propose("city", draft("Bursa", { needsReview: true, reason: "Two cities are named." }))
    o.propose("note", draft("Kargo"))
  })
  await act((o) => o.acceptRest())
  expect(now.origins.pending).toEqual(["city"])
  expect(now.origins.entry("term")!.state).toBe("accepted")
})
test("an agent that kept an old copy of the functions still cannot overwrite", async () => {
  const { now, act } = await form()
  const old = now.origins
  await act((o) => o.change("city", "İzmir"))
  expect((await act(() => old.propose("city", draft("Bursa")))).applied).toBe(false)
  await act(() => old.propose("term", draft(45)))
  expect(now.values).toMatchObject({ city: "İzmir", term: 45 })
})
