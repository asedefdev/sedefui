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
  return (
    <div className="flex flex-col gap-10">
      <Stepper aria-label="Application" progress="3 / 4">
        {items}
      </Stepper>
      <Stepper aria-label="Application, vertical" progress="3 / 4" orientation="vertical">
        {items}
      </Stepper>
    </div>
  )
}
