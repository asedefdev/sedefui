import { Skeleton } from "@/registry/sedef/ui/skeleton"

export function SkeletonExample() {
  return (
    <div aria-busy="true" className="flex w-full max-w-xs items-center gap-3">
      <Skeleton className="size-10 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  )
}
