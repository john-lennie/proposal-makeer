import Link from "next/link";
import { ArrowLeft } from "@/components/icons";
import { Skeleton, SkeletonField } from "@/components/skeleton";

export default function ProposalEditorLoading() {
  return <div className="ui-shell ui-light proposal-workbench flex min-h-screen flex-col" aria-busy="true" aria-label="Loading proposal editor">
    <header className="editor-menubar flex min-h-[56px] flex-wrap items-center justify-between gap-4 border-b border-[#e5e5e5] px-4 py-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-4">
        <Link href="/dashboard" className="grid size-9 shrink-0 place-items-center rounded-full border border-black/10" aria-label="Back to dashboard"><ArrowLeft /></Link>
        <div className="grid gap-2"><Skeleton className="h-4 w-44" /><p className="text-xs text-black">Draft workspace</p></div>
      </div>
      <div className="flex flex-wrap items-center gap-2" aria-hidden="true"><Skeleton className="mr-3 h-3 w-32" /><Skeleton className="h-10 w-24" /><Skeleton className="h-10 w-32" /><Skeleton className="h-10 w-24" /></div>
    </header>
    <div className="grid min-w-0 flex-1 grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="editor-sidebar min-w-0 border-b border-[#e5e5e5] lg:border-b-0 lg:border-r" aria-label="Loading proposal sections">
        <div className="px-5 py-5"><p className="text-xs font-semibold uppercase tracking-[.16em] text-black">Proposal</p></div>
        <div className="flex gap-6 overflow-hidden px-5 pb-5 lg:grid lg:gap-7">
          {Array.from({ length: 10 }, (_, index) => <div key={index} className="flex shrink-0 items-center gap-3"><Skeleton className="h-3 w-4" /><Skeleton className={`h-3 ${index % 2 ? "w-24" : "w-32"}`} /></div>)}
        </div>
      </aside>
      <main className="editor-inspector min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 grid gap-3"><p className="eyebrow">Proposal settings</p><Skeleton className="h-9 w-56" /></div>
          <div className="editor-panel">
            <div className="grid gap-6 sm:grid-cols-2"><div className="sm:col-span-2"><SkeletonField label="Proposal title" /></div><SkeletonField label="Client name" /><SkeletonField label="Public slug" /></div>
            <div className="mt-7 flex items-center justify-between gap-4 border-t border-black/10 pt-5"><Skeleton className="h-3 w-40" /><Skeleton className="h-10 w-28" /></div>
          </div>
          <div className="editor-panel mt-6">
            <h2 className="text-lg text-black">Client link protection</h2>
            <div className="mt-3 grid gap-3"><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-3/4" /></div>
            <div className="mt-5 flex items-center gap-3"><Skeleton className="size-4" /><Skeleton className="h-3 w-48" /></div>
            <Skeleton className="ml-auto mt-6 h-9 w-32" />
          </div>
        </div>
      </main>
    </div>
  </div>;
}
