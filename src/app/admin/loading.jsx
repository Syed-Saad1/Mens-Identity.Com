import { Skeleton, SkeletonTable, SkeletonStatus } from "@/components/ui/skeleton";

export default function AdminLoading() {
  return (
    <div className="min-w-0 space-y-6">
      <SkeletonStatus label="Loading administration page" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-7 w-56" />
        </div>
        <Skeleton className="h-11 w-32" />
      </SkeletonStatus>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => <div key={item} className="space-y-3 rounded-lg border border-outline-variant bg-surface p-5"><Skeleton className="h-3 w-2/3" /><Skeleton className="h-7 w-1/2" /></div>)}
      </div>
      <SkeletonTable rows={7} columns={5} />
    </div>
  );
}
