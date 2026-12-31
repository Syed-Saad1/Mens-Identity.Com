export function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse motion-reduce:animate-none rounded-sm bg-surface-container ${className}`}
    />
  );
}

export function SkeletonStatus({ label, className = "", children }) {
  return (
    <div role="status" aria-label={label} aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function SkeletonRows({ count = 5, className = "" }) {
  return (
    <SkeletonStatus label="Loading content" className={className}>
      <div className="divide-y divide-divider">
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="flex items-center gap-4 px-4 py-4 sm:px-6">
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-3.5 w-2/5" />
              <Skeleton className="h-3 w-3/5" />
            </div>
            <Skeleton className="hidden h-4 w-20 sm:block" />
            <Skeleton className="h-9 w-20" />
          </div>
        ))}
      </div>
    </SkeletonStatus>
  );
}

export function SkeletonTable({ rows = 6, columns = 5 }) {
  return (
    <SkeletonStatus label="Loading table" className="overflow-hidden">
      <div className="flex gap-4 border-b border-divider bg-surface-container-low px-4 py-4 sm:px-6">
        {Array.from({ length: columns }, (_, index) => (
          <Skeleton key={index} className={`h-3.5 ${index === 0 ? "w-1/4" : "hidden w-1/6 sm:block"}`} />
        ))}
      </div>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex items-center gap-4 border-b border-divider px-4 py-4 sm:px-6">
          {Array.from({ length: columns }, (_, column) => (
            <Skeleton key={column} className={`${column === 0 ? "h-4 w-1/4" : "hidden h-4 w-1/6 sm:block"}`} />
          ))}
        </div>
      ))}
    </SkeletonStatus>
  );
}

export function SkeletonForm({ fields = 4, label = "Loading form" }) {
  return (
    <SkeletonStatus label={label} className="max-w-2xl space-y-6">
      {Array.from({ length: fields }, (_, index) => (
        <div key={index} className="space-y-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-11 w-full rounded-md" />
        </div>
      ))}
      <Skeleton className="h-11 w-32" />
    </SkeletonStatus>
  );
}

export function SkeletonDashboard({ analytics = false }) {
  if (!analytics) {
    return (
      <SkeletonStatus label="Loading dashboard" className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="space-y-3 rounded-lg border border-outline-variant bg-surface p-5">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-7 w-1/2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_2fr]">
          <div className="space-y-4 rounded-lg border border-outline-variant bg-surface p-5">
            <Skeleton className="h-5 w-1/2" />
            {[0, 1, 2].map((index) => (
              <div key={index} className="space-y-2 border-t border-outline-variant pt-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
          <div className="space-y-4 rounded-lg border border-outline-variant bg-surface p-5">
            <Skeleton className="h-5 w-1/3" />
            <SkeletonRows count={5} />
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-[2fr_minmax(0,1fr)]">
          <div className="space-y-4 rounded-lg border border-outline-variant bg-surface p-5">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-44 w-full" />
          </div>
          <div className="space-y-4 rounded-lg border border-outline-variant bg-surface p-5">
            <Skeleton className="h-5 w-1/2" />
            {[0, 1, 2, 3].map((index) => (
              <Skeleton key={index} className="h-4 w-full" />
            ))}
          </div>
        </div>
      </SkeletonStatus>
    );
  }

  return (
    <SkeletonStatus label="Loading sales analytics" className="space-y-6">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="space-y-3 rounded-lg border border-outline-variant bg-surface p-5">
            <Skeleton className="h-3.5 w-2/3" />
            <Skeleton className="h-7 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: analytics ? 2 : 2 }, (_, index) => (
          <div key={index} className="space-y-4 rounded-lg border border-outline-variant bg-surface p-5">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-52 w-full" />
          </div>
        ))}
      </div>
    </SkeletonStatus>
  );
}

export function SkeletonDetail({ label = "Loading details" }) {
  return (
    <SkeletonStatus label={label} className="space-y-6">
      <Skeleton className="h-7 w-52" />
      <div className="grid gap-5 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div key={index} className="space-y-4 rounded-lg border border-outline-variant bg-surface p-5">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </div>
      <SkeletonRows count={3} />
    </SkeletonStatus>
  );
}

export function CheckoutSkeleton({
  step = 1,
  label = "Loading checkout",
  variant = step === 1 ? "delivery" : "steps",
}) {
  if (variant === "confirmation") {
    return (
      <SkeletonStatus label={label} className="min-h-[60vh] bg-surface">
        <div className="w-full bg-surface-container-low">
          <div className="content-frame space-y-2 px-5 py-6 sm:px-8">
            <Skeleton className="h-7 w-44" />
            <Skeleton className="h-4 w-36" />
          </div>
        </div>
        <div className="content-frame flex flex-col items-center px-5 pb-12 pt-12 text-center sm:px-8 sm:pb-16 sm:pt-16">
          <Skeleton className="h-32 w-36" />
          <div className="mt-4 flex w-full max-w-xl flex-col items-center gap-3">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-8 w-64 max-w-full" />
            <Skeleton className="h-4 w-full max-w-md" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <div className="mt-6 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
            {[0, 1].map((item) => <div key={item} className="space-y-2 rounded-lg border border-outline-variant bg-background p-4"><Skeleton className="h-3 w-24" /><Skeleton className="h-4 w-32" /></div>)}
          </div>
          <div className="mt-4 w-full max-w-2xl space-y-3 rounded-lg border border-outline-variant bg-surface p-4 sm:p-5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-px w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-6 w-full" />
          </div>
          <div className="mt-5 flex w-full max-w-2xl flex-col gap-3 sm:flex-row sm:justify-center">
            <Skeleton className="h-11 w-full sm:w-40" />
            <Skeleton className="h-11 w-full sm:w-40" />
          </div>
        </div>
      </SkeletonStatus>
    );
  }

  return (
    <div className={variant === "delivery" ? "min-h-dvh bg-background" : "flex min-w-0 flex-1 flex-col bg-background"}>
      {variant === "delivery" ? (
        <div className="w-full bg-surface-container-low">
          <div className="content-frame space-y-2 px-5 py-6 lg:py-8">
            <Skeleton className="h-8 w-36" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
      ) : (
        <div className="border-b border-divider bg-surface px-4 py-5">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-5">
            <Skeleton className="h-10 w-36" />
            <div className="hidden items-center gap-5 md:flex">
              {[0, 1, 2].map((item) => <Skeleton key={item} className="h-8 w-28" />)}
            </div>
            <Skeleton className="h-5 w-28" />
          </div>
        </div>
      )}
      <SkeletonStatus label={label} className={`mx-auto grid w-full max-w-6xl flex-1 gap-8 px-4 py-8 ${step === 1 ? "lg:grid-cols-[minmax(0,1fr)_360px]" : "lg:grid-cols-[minmax(0,1fr)_360px]"}`}>
        <div className="min-w-0 space-y-6">
          {step === 1 ? (
            <>
              {Array.from({ length: 5 }, (_, index) => (
                <div key={index} className={`space-y-2 ${index === 0 ? "max-w-full" : "max-w-sm"}`}>
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-11 w-full rounded-md" />
                </div>
              ))}
              <Skeleton className="h-11 w-40" />
            </>
          ) : step === 2 ? (
            <>
              <div className="space-y-2"><Skeleton className="h-8 w-56" /><Skeleton className="h-4 w-2/3" /></div>
              {[0, 1].map((item) => (
                <div key={item} className="space-y-3 rounded-lg border border-outline-variant bg-surface p-4 sm:p-6">
                  <div className="flex items-start gap-4"><Skeleton className="mt-1 size-4 rounded-full" /><div className="min-w-0 flex-1 space-y-3"><Skeleton className="h-5 w-48 max-w-full" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-3/4" /></div></div>
                </div>
              ))}
              <Skeleton className="h-12 w-40 justify-self-end" />
            </>
          ) : (
            <>
              <div className="space-y-2"><Skeleton className="h-8 w-56" /><Skeleton className="h-4 w-2/3" /></div>
              <div className="grid gap-4 md:grid-cols-2">
                {[0, 1].map((item) => <div key={item} className="space-y-3 rounded-lg border border-outline-variant bg-surface p-4"><Skeleton className="h-5 w-32" /><Skeleton className="h-4 w-2/3" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-1/2" /></div>)}
              </div>
              <div className="space-y-4 rounded-lg border border-outline-variant bg-surface p-4 sm:p-6"><Skeleton className="h-5 w-40" />{[0, 1].map((item) => <div key={item} className="flex items-center gap-4 border-t border-divider pt-4"><Skeleton className="h-[72px] w-14 shrink-0" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3.5 w-1/3" /></div><Skeleton className="h-4 w-20" /></div>)}</div>
            </>
          )}
        </div>
        {step !== 1 || variant === "delivery" ? (
          <div className="h-fit space-y-5 rounded-lg border border-outline-variant bg-surface p-5">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-px w-full" />
            {Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-4 w-full" />)}
            <Skeleton className="h-11 w-full" />
          </div>
        ) : null}
      </SkeletonStatus>
    </div>
  );
}
