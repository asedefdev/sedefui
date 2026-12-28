import { Input } from "@/registry/sedef/ui/input"

export function InputExample() {
  return (
    <div className="w-full max-w-sm">
      <Input type="search" aria-label="Search members" placeholder="Name or email" />
    </div>
  )
}
