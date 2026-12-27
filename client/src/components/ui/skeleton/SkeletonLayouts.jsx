import Skeleton from "./Skeleton.jsx";

function SongCardSkeleton() {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-border bg-surface p-3 sm:gap-4 sm:p-4">
      <Skeleton className="size-16 shrink-0 rounded-lg sm:size-20" />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="mt-2 h-3 w-1/3" />
      </div>
    </div>
  );
}

function CategoryCardSkeleton() {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface p-2 sm:rounded-2xl sm:p-3">
      <Skeleton className="aspect-[4/4.5] rounded-lg sm:aspect-[4/5] sm:rounded-xl" />
      <div className="space-y-2 px-1 pb-1 pt-3 sm:pt-4">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}

function SongListSkeleton({
  count = 6,
  className = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
  statusLabel = "Loading songs",
}) {
  return (
    <div
      className={className}
      role={statusLabel ? "status" : undefined}
      aria-label={statusLabel || undefined}
    >
      {Array.from({ length: count }, (_, index) => (
        <SongCardSkeleton key={index} />
      ))}
    </div>
  );
}

function CategoryGridSkeleton({
  count = 5,
  className = "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5",
}) {
  return (
    <div className={className} role="status" aria-label="Loading categories">
      {Array.from({ length: count }, (_, index) => (
        <CategoryCardSkeleton key={index} />
      ))}
    </div>
  );
}

function LyricsSkeleton() {
  return (
    <section
      className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6"
      role="status"
      aria-label="Loading lyrics"
    >
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <Skeleton className="size-24 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1 space-y-5">
            <Skeleton className="h-8 w-2/3" />
            <div className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-4 w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-10">
        <Skeleton className="mb-6 h-7 w-28" />
        <div className="space-y-5">
          <Skeleton className="h-5 w-5/6" />
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-5 w-3/5" />
        </div>
      </div>
    </section>
  );
}

function CategoryPageSkeleton() {
  return (
    <div
      className="mx-auto min-h-screen max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
      role="status"
      aria-label="Loading category"
    >
      <Skeleton className="h-4 w-28" />
      <section className="mb-8 mt-8">
        <div className="flex items-center gap-4 sm:gap-6">
          <Skeleton className="size-24 shrink-0 rounded-xl sm:size-32" />
          <div className="min-w-0 flex-1 space-y-3">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-full max-w-xl" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      </section>
      <div className="mb-6">
        <Skeleton className="h-7 w-52" />
      </div>
      <SongListSkeleton
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        statusLabel=""
      />
    </div>
  );
}

function PageSkeleton() {
  return (
    <div
      className="min-h-screen bg-background"
      role="status"
      aria-label="Loading page"
    >
      <div className="border-b border-border bg-surface px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <Skeleton className="h-7 w-36" />
          <div className="flex gap-3">
            <Skeleton className="h-9 w-24" />
            <Skeleton className="h-9 w-24" />
          </div>
        </div>
      </div>
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-3">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-5 w-80 max-w-full" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      </main>
    </div>
  );
}

function AdminLoginSkeleton() {
  return (
    <main
      className="flex min-h-screen items-center justify-center bg-background px-4 py-12"
      role="status"
      aria-label="Checking authentication"
    >
      <div className="w-full max-w-md">
        <Skeleton className="mb-8 h-5 w-36" />
        <div className="rounded-2xl border border-border bg-surface p-7 sm:p-9">
          <div className="mb-7 flex flex-col items-center gap-4">
            <Skeleton className="size-14 rounded-2xl" />
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-4 w-64 max-w-full" />
          </div>
          <div className="space-y-5">
            <Skeleton className="h-11 w-full rounded-lg" />
            <Skeleton className="h-11 w-full rounded-lg" />
            <Skeleton className="h-11 w-full rounded-lg" />
          </div>
          <Skeleton className="mt-7 h-5 w-full" />
        </div>
      </div>
    </main>
  );
}

function SongRowsSkeleton({ count = 6, actions = 2 }) {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-border bg-surface"
      role="status"
      aria-label="Loading songs"
    >
      <div className="divide-y divide-border">
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="flex items-center gap-4 p-4 sm:p-5">
            <Skeleton className="size-14 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
            {actions > 0 && (
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {Array.from({ length: actions }, (_, actionIndex) => (
                  <Skeleton
                    key={actionIndex}
                    className={
                      actions === 1
                        ? "h-9 w-20 rounded-lg"
                        : "size-9 rounded-lg"
                    }
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function CategoryRowsSkeleton({ count = 5 }) {
  return (
    <div
      className="overflow-hidden rounded-xl border border-border"
      role="status"
      aria-label="Loading categories"
    >
      <div className="divide-y divide-border">
        {Array.from({ length: count }, (_, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <Skeleton className="size-16 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Skeleton className="h-9 w-28 rounded-lg" />
              <Skeleton className="h-9 w-16 rounded-lg" />
              <Skeleton className="h-9 w-20 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SongFormSkeleton() {
  return (
    <div
      className="space-y-8 rounded-2xl border border-border bg-surface p-6 sm:p-8"
      role="status"
      aria-label="Loading song details"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-11 w-full rounded-lg" />
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-40 w-full rounded-lg" />
      </div>
      <Skeleton className="h-11 w-36 rounded-lg" />
    </div>
  );
}

export {
  AdminLoginSkeleton,
  CategoryCardSkeleton,
  CategoryGridSkeleton,
  CategoryPageSkeleton,
  CategoryRowsSkeleton,
  LyricsSkeleton,
  PageSkeleton,
  SongCardSkeleton,
  SongFormSkeleton,
  SongListSkeleton,
  SongRowsSkeleton,
};
