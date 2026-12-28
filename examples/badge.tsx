import { Badge } from "@/registry/sedef/ui/badge"

export function BadgeExample() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Badge>New</Badge>
      <Badge variant="secondary">Draft</Badge>
      <Badge variant="secondary" share={0.5}>
        In review
      </Badge>
      <Badge variant="outline">Template</Badge>
      <Badge variant="success">Published</Badge>
      <Badge variant="warning">Expires soon</Badge>
      <Badge variant="destructive">Failed</Badge>
    </div>
  )
}
