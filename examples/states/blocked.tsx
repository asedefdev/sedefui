import { Blocked, BlockedAction, BlockedReason, BlockedSection } from "@/registry/sedef/ui/blocked"
import { Button } from "@/registry/sedef/ui/button"

export function BlockedStates({ long }: { long: boolean }) {
  const [text, reason, action, title] = long
    ? [
        "Yayınla",
        "Bu sayfayı yayınlamadan önce hukuk biriminin onaylaması gerekiyor. Işık Çağlar onaylayabilir.",
        "Onay iste",
        "Faturalar bu hesapta görünmüyor",
      ]
    : ["Publish", "Only account owners can see invoices.", "Ask for access", "Invoices are not available"]
  const variants = ["default", "outline", "secondary", "ghost"] as const
  return (
    <div className="flex flex-col gap-8">
      {[true, false].map((when) => (
        <div key={String(when)} className="flex flex-wrap gap-2">
          {variants.map((variant) => (
            <Blocked key={variant} when={when} render={<Button variant={variant}>{text}</Button>}>
              <BlockedReason>{reason}</BlockedReason>
            </Blocked>
          ))}
        </div>
      ))}
      <BlockedSection title={title} className="rounded-xl bg-card shadow-raised">
        <BlockedReason>{reason}</BlockedReason>
        <BlockedAction>{action}</BlockedAction>
      </BlockedSection>
    </div>
  )
}
