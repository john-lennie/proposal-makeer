import { AppShell } from "@/components/app-shell";
import { Skeleton, SkeletonField } from "@/components/skeleton";

export default function BrandSettingsLoading() {
  return <AppShell active="brand" profileLoading>
    <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-16" aria-busy="true" aria-label="Loading brand settings">
      <p className="eyebrow">Studio identity</p><h1 className="ui-page-title">Brand settings</h1>
      <div className="mb-10 mt-4 grid max-w-xl gap-3"><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-3/4" /></div>
      <div className="grid items-start gap-10 lg:grid-cols-2">
        <div className="editor-panel grid gap-6"><p className="text-sm font-medium">Your studio identity</p><SkeletonField label="Studio name" /><SkeletonField label="Logo image URL" /><SkeletonField label="Accent color" /><SkeletonField label="Heading typography" /><Skeleton className="h-9 w-28" /></div>
        <div><p className="eyebrow mb-4">Live brand preview</p><div className="rounded-xl border border-black/10 bg-white p-8 sm:p-10"><div className="flex items-center gap-3"><Skeleton className="size-10" /><Skeleton className="h-4 w-32" /></div><Skeleton className="mt-20 h-3 w-36" /><div className="mt-5 grid gap-3"><Skeleton className="h-9 w-full" /><Skeleton className="h-9 w-3/4" /></div><Skeleton className="mt-6 h-3 w-full" /><Skeleton className="mt-3 h-3 w-4/5" /></div></div>
      </div>
    </main>
  </AppShell>;
}
