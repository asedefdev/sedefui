import { Stepper, StepperDescription, StepperItem, StepperTitle } from "@/registry/sedef/ui/stepper"

export function StepperStates({ long }: { long: boolean }) {
  const [first, second, third, fourth, text] = long
    ? [
        "Şirket ve yetkili bilgileri",
        "Uluslararası uygunluk belgeleri",
        "Değerlendirme komisyonu",
        "İmza",
        "Işık geçirmeyen zarfla da gönderilebilir.",
      ]
    : ["Company", "Documents", "Review", "Signature", "Takes about a minute."]
  const items = (
    <>
      <StepperItem state="done" stateLabel="Done">
        <StepperTitle>{first}</StepperTitle>
        <StepperDescription>{text}</StepperDescription>
      </StepperItem>
      <StepperItem state="error" stateLabel="Needs attention">
        <StepperTitle>{second}</StepperTitle>
        <StepperDescription>{text}</StepperDescription>
      </StepperItem>
      <StepperItem state="current">
        <StepperTitle>{third}</StepperTitle>
        <StepperDescription>{text}</StepperDescription>
      </StepperItem>
      <StepperItem state="upcoming">
        <StepperTitle>{fourth}</StepperTitle>
        <StepperDescription>{text}</StepperDescription>
      </StepperItem>
    </>
  )
  const t = (tr: string, en: string) => (long ? tr : en)
  const said = {
    working: t("Sürüyor", "Going on"),
    stopped: t("Siz durdurdunuz", "You stopped it"),
    offline: t("Bağlantı yok. İş arkada sürüyor.", "No connection. The work goes on."),
  }
  const work = (state: "working" | "stopped" | "offline") => (
    <Stepper
      aria-label={`${t("Hazırlık", "Preparation")}, ${said[state]}`}
      progress="2 / 4"
      orientation="vertical"
      className="max-w-xl"
    >
      <StepperItem state="done" stateLabel="Done" time="4:12" details="12 pages" detailsLabel={t("Günlük", "Log")}>
        <StepperTitle>{t("Sitenizdeki bütün sayfalar okundu", "Your pages are read")}</StepperTitle>
      </StepperItem>
      <StepperItem
        state={state}
        stateLabel={said[state]}
        time="1:02:47"
        details={"14:02 home\n14:03 about\n14:05 contact"}
        detailsLabel={t("Günlük", "Log")}
      >
        <StepperTitle>{t("Kopya kuruluyor ve deneniyor", "The copy is built")}</StepperTitle>
      </StepperItem>
      <StepperItem state="upcoming" time={t("yaklaşık 5 dk", "about 5 min")}>
        <StepperTitle>{t("İki hali karşılaştırılacak", "Both are compared")}</StepperTitle>
      </StepperItem>
      <StepperItem state="upcoming">
        <StepperTitle>{t("Yayına hazır olacak", "Ready to go online")}</StepperTitle>
      </StepperItem>
    </Stepper>
  )
  return (
    <div className="flex flex-col gap-10">
      <Stepper aria-label="Application" progress="3 / 4">
        {items}
      </Stepper>
      <Stepper aria-label="Application, vertical" progress="3 / 4" orientation="vertical">
        {items}
      </Stepper>
      {work("working")}
      {work("stopped")}
      {work("offline")}
      <Stepper aria-label={t("Hazırlık", "Preparation")} progress="2 / 3">
        <StepperItem state="done" stateLabel="Done">
          <StepperTitle>{t("Sayfalar okundu", "Pages read")}</StepperTitle>
        </StepperItem>
        <StepperItem state="working" stateLabel="Going on">
          <StepperTitle>{t("Kopya kuruluyor", "Copy built")}</StepperTitle>
        </StepperItem>
        <StepperItem state="upcoming">
          <StepperTitle>{t("Karşılaştırılacak", "Compared")}</StepperTitle>
        </StepperItem>
      </Stepper>
    </div>
  )
}
