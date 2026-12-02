import { Skeleton } from "@/components/skeleton";

export default function PreviewLoading() {
  return <main className="ui-shell ui-light min-h-screen" aria-busy="true" aria-label="Loading proposal preview">
    <header className="editor-menubar flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e5e5] px-5 py-4">
      <div className="grid gap-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-64" /></div>
      <div className="flex flex-wrap items-center gap-4"><div className="editor-mode-switch"><Skeleton className="h-7 w-24" /><Skeleton className="h-7 w-20" /></div><Skeleton className="h-3 w-24" /><Skeleton className="h-9 w-36" /></div>
    </header>
    <div className="ui-shell ui-light editor-statusbar border-b border-[#e5e5e5] px-5 py-3"><Skeleton className="h-3 w-full max-w-xl" /></div>
    <article className="proposal-document">
      <section id="cover" className="proposal-section">
        <div className="mx-auto mb-20 flex max-w-6xl items-center gap-3"><Skeleton className="size-10" /><Skeleton className="h-4 w-40" /></div>
        <div className="mx-auto max-w-6xl"><Skeleton className="h-3 w-32" /><div className="mt-6 grid max-w-3xl gap-4"><Skeleton className="h-12 w-full" /><Skeleton className="h-12 w-3/4" /></div><div className="mt-10 grid max-w-2xl gap-3"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-4/5" /></div><div className="mt-16 grid gap-8 border-t border-black/10 pt-6 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <div key={index} className="grid gap-3"><Skeleton className="h-2 w-20" /><Skeleton className="h-3 w-28" /></div>)}</div></div>
      </section>
    </article>
  </main>;
}
