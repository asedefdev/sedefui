import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/sedef/ui/accordion"

export function AccordionStates({ long }: { long: boolean }) {
  const [title, text] = long
    ? [
        "Uluslararası satın alma sözleşmelerinin değerlendirilmesi ve onaylanması",
        "Değerlendirme, sözleşmenin tutarına göre bir ya da iki yönetici tarafından yapılır. Işık geçirmeyen zarflar kabul edilmez.",
      ]
    : ["Billing", "Invoices come on the first day of every month."]
  return (
    <Accordion defaultValue={["open"]}>
      <AccordionItem value="open">
        <AccordionTrigger level={2}>{title}</AccordionTrigger>
        <AccordionContent>{text}</AccordionContent>
      </AccordionItem>
      <AccordionItem value="closed">
        <AccordionTrigger level={2}>{title}</AccordionTrigger>
        <AccordionContent>{text}</AccordionContent>
      </AccordionItem>
      <AccordionItem value="disabled" disabled>
        <AccordionTrigger level={2}>{title}</AccordionTrigger>
        <AccordionContent>{text}</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
