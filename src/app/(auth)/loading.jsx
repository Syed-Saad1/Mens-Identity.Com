import { Skeleton, SkeletonStatus } from "@/components/ui/skeleton";

export default function AuthLoading() {
  return (
    <SkeletonStatus label="Loading account form" className="mx-auto flex min-h-[55vh] w-full max-w-sm flex-col justify-center gap-5 px-4 py-10">
      <Skeleton className="h-7 w-40 self-center" />
      <Skeleton className="h-10 w-full rounded-md" />
      <Skeleton className="h-10 w-full rounded-md" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-4 w-2/3 self-center" />
    </SkeletonStatus>
  );
}
