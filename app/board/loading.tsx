export default function BoardLoading() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 animate-pulse px-5 py-8">
      <div className="mb-6 flex items-end justify-between">
        <div className="space-y-2">
          <div className="h-7 w-28 rounded bg-slate-200" />
          <div className="h-3 w-56 rounded bg-slate-100" />
        </div>
        <div className="h-9 w-20 rounded-lg bg-slate-200" />
      </div>

      <div className="mb-4 flex justify-between gap-3">
        <div className="flex gap-1.5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-7 w-12 rounded-lg bg-slate-100" />
          ))}
        </div>
        <div className="h-8 w-44 rounded-lg bg-slate-100" />
      </div>

      <div className="space-y-px overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="space-y-2 border-b border-slate-100 px-4 py-4">
            <div className="h-4 w-2/3 rounded bg-slate-100" />
            <div className="h-3 w-40 rounded bg-slate-50" />
          </div>
        ))}
      </div>
    </main>
  );
}
