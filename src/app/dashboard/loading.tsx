import { AppShell } from "@/components/app-shell";
import { Skeleton } from "@/components/skeleton";

export default function DashboardLoading() {
  return <AppShell active="dashboard" profileLoading>
    <main className="workspace-page" aria-busy="true" aria-label="Loading proposals">
      <div className="workspace-page-heading">
        <div className="grid gap-4"><p className="ui-kicker">Workspace / Proposals</p><Skeleton className="h-10 w-64" /></div>
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="workspace-collection-bar"><h2>All proposals</h2><Skeleton className="h-3 w-24" /></div>
      <div className="proposal-grid" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => <div key={index}>
          <div className="proposal-tile-canvas">
            <div className="proposal-tile-paper justify-between"><Skeleton className="h-2 w-16" /><div className="grid gap-3"><Skeleton className="h-5 w-4/5" /><Skeleton className="h-5 w-3/5" /></div><Skeleton className="h-2 w-24" /></div>
          </div>
          <div className="proposal-tile-details grid gap-3"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /><div className="proposal-tile-actions"><Skeleton className="h-3 w-24" /><Skeleton className="h-3 w-20" /></div></div>
        </div>)}
      </div>
    </main>
  </AppShell>;
}
