export default function ShopLoading() {
  return (
    <div className="container-page py-10">
      <div className="h-8 w-48 skeleton rounded-md" />
      <div className="mt-3 h-4 w-72 skeleton rounded" />
      <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-xl border border-ink-100 bg-white"
          >
            <div className="skeleton aspect-[4/3]" />
            <div className="space-y-2 p-3.5">
              <div className="h-3 w-2/3 skeleton rounded" />
              <div className="h-4 w-full skeleton rounded" />
              <div className="h-4 w-1/2 skeleton rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
