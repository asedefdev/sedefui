"use client"

import { AgentRun, type AgentRunLabels, type AgentRunState, type AgentStep } from "@/registry/sedef/ui/agent-run"
import { Button } from "@/registry/sedef/ui/button"

const none = () => {}

export function AgentRunStates({ long }: { long: boolean }) {
  const words: Record<AgentRunState, string> = long
    ? {
        working: "Çalışıyor",
        waiting: "Kararınızı bekliyor",
        paused: "Durduruldu",
        done: "Bütün adımlar bitti",
        failed: "Bir hata yüzünden durdu",
      }
    : { working: "Working", waiting: "Waiting for you", paused: "Paused", done: "Done", failed: "Stopped by an error" }
  const labels: AgentRunLabels = {
    pause: "Pause",
    resume: "Resume",
    stop: "Stop",
    person: "You",
    move: (title) => `Move ${title}`,
    moveHelp: "Drag it, or press the up and down arrow keys.",
    moved: (title, position) => `${title}: ${position}`,
    remove: (title) => `Remove ${title}`,
    progress: (done, total) => (long ? `${done} / ${total}` : `${done} of ${total}`),
    states: {
      planned: "not started",
      working: "in progress",
      waiting: "waiting",
      done: "done",
      skipped: "skipped",
      failed: "failed",
    },
  }
  const titles = long
    ? [
        "Ödeme günü geçmiş bütün faturaları ve müşterilerini bul",
        "Müşterilerin geçmiş ödemelerini oku",
        "Her müşteriye geçmişine uygun bir hatırlatma gönder",
        "Işıklar Uluslararası Nakliyat için indirim öner",
        "Finans ekibi için ayrıntılı bir özet yaz",
      ]
    : ["Find overdue invoices", "Read past payments", "Send the reminders", "Offer a discount", "Write a summary"]
  const step = (index: number, more: Partial<AgentStep> & Pick<AgentStep, "state">): AgentStep => ({
    id: String(index),
    title: titles[index]!,
    ...more,
  })
  const found = step(0, { state: "done", result: long ? "42 fatura bulundu" : "42 invoices", detail: "1,284" })
  const planned = [step(3, { state: "planned" }), step(4, { state: "planned", fixed: true })]
  const actions = (
    <>
      <Button size="sm">{long ? "Bu seferlik izin ver" : "Allow once"}</Button>
      <Button size="sm" variant="ghost">
        {long ? "Bu adımı atla" : "Skip this step"}
      </Button>
    </>
  )
  const sending = step(2, {
    state: "working",
    progress: { done: 17, total: 38 },
    note: long ? "Işıklar Uluslararası Nakliyat ve Ticaret A.Ş. için yazılıyor" : "Writing to Hopper Logistics",
    messages: [
      {
        id: "1",
        text: long
          ? "Eski müşterilere daha nazik yaz, son uyarıyı kimseye bana sormadan gönderme"
          : "Be kinder to old customers",
      },
    ],
  })
  const steps: Record<AgentRunState, AgentStep[]> = {
    working: [found, step(1, { state: "skipped", result: long ? "Atlandı" : "Skipped" }), sending, ...planned],
    paused: [found, sending, ...planned],
    waiting: [
      found,
      step(3, {
        state: "waiting",
        result: "€740",
        note: long
          ? "Bu indirim €740. Ajan tek başına en çok €500 indirim yapabilir."
          : "This discount is €740. The agent may give up to €500 alone.",
        actions,
      }),
      step(4, { state: "planned" }),
    ],
    failed: [
      found,
      step(2, {
        state: "failed",
        note: long
          ? "E-posta sunucusu yanıt vermiyor. 17 hatırlatma gitti, 21 tanesi bekliyor."
          : "The mail server does not answer. 17 were sent.",
        actions: <Button size="sm">{long ? "Yeniden dene" : "Try again"}</Button>,
      }),
      ...planned,
    ],
    done: [
      found,
      step(2, { state: "done", result: long ? "38 e-posta gönderildi" : "38 sent", detail: "38" }),
      step(4, { state: "done", result: long ? "Hazır" : "Ready" }),
    ],
  }
  return (
    <div className="grid gap-10 sm:grid-cols-2">
      {(["working", "waiting", "paused", "failed", "done"] as const).map((state) => (
        <AgentRun
          key={state}
          label={words[state]}
          steps={steps[state]}
          state={state}
          stateLabel={words[state]}
          time="0:42"
          labels={labels}
          onPause={none}
          onResume={none}
          onOrderChange={none}
          onRemove={none}
        />
      ))}
      <AgentRun
        label={long ? "Yarıda bekletilemeyen iş" : "Work that can only be stopped"}
        steps={steps.working}
        state="working"
        stateLabel={words.working}
        time="1:08"
        labels={labels}
        onStop={none}
      />
    </div>
  )
}
