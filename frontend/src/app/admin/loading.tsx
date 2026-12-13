export default function AdminLoading() {
  return (
    <div>
      <div className="h-7 w-40 animate-pulse rounded bg-ink-100" />
      <div className="mt-2 h-4 w-72 animate-pulse rounded bg-ink-100" />
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-ink-100 bg-white p-4">
            <div className="h-3 w-24 animate-pulse rounded bg-ink-100" />
            <div className="mt-3 h-7 w-32 animate-pulse rounded bg-ink-100" />
          </div>
        ))}
      </div>
      <div className="mt-6 h-64 animate-pulse rounded-xl border border-ink-100 bg-white" />
    </div>
  );
}
