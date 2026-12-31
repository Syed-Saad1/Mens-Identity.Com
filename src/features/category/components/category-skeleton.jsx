import { Skeleton, SkeletonStatus } from "@/components/ui/skeleton";

export function CategorySkeleton() {
  return (
    <SkeletonStatus label="Loading categories" className="space-y-4 rounded-lg border border-outline-variant bg-surface p-5">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="flex items-center gap-4">
          <Skeleton className="size-12 rounded-md" />

          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-1/4" />
          </div>

          <Skeleton className="h-6 w-16" />
        </div>
      ))}
    </SkeletonStatus>
  );
}
