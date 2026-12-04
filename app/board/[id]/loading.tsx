export default function PostLoading() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 animate-pulse px-5 py-8">
      <div className="mb-4 h-3 w-20 rounded bg-slate-100" />

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="h-5 w-14 rounded bg-slate-100" />
        <div className="h-8 w-3/4 rounded bg-slate-200" />
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="h-9 w-9 rounded-full bg-slate-100" />
          <div className="space-y-1.5">
            <div className="h-3 w-24 rounded bg-slate-100" />
            <div className="h-3 w-36 rounded bg-slate-50" />
          </div>
        </div>
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-slate-50" />
          <div className="h-4 w-5/6 rounded bg-slate-50" />
          <div className="h-4 w-2/3 rounded bg-slate-50" />
        </div>
      </div>
    </main>
  );
}
