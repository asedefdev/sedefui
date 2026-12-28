import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/sedef/ui/accordion"

export function AccordionExample() {
  return (
    <div className="w-full max-w-md rounded-2xl bg-card p-(--space-section) shadow-raised">
      <Accordion defaultValue={["when"]}>
        <AccordionItem value="when">
          <AccordionTrigger level={2}>When do we send invoices?</AccordionTrigger>
          <AccordionContent>On the first day of every month, to everyone with the billing role.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="change">
          <AccordionTrigger level={2}>Can we change plans mid-month?</AccordionTrigger>
          <AccordionContent>Yes. You pay only for the days on each plan.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="leave">
          <AccordionTrigger level={2}>What happens when we leave?</AccordionTrigger>
          <AccordionContent>Your pages stay readable for 30 days, and you can export them.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
