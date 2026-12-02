import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ArrowUpRight, Eye, Plus } from "@/components/icons";
import { listWorkspaceProposals } from "@/data/proposals";
import { getWorkspaceMemberProfile, requireWorkspaceMember } from "@/lib/authorization";

export const metadata = { title: "Proposals — Forthway" };
export const dynamic = "force-dynamic";
const dateFormatter = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", year: "numeric" });

export default async function DashboardPage() {
  const context = await requireWorkspaceMember();
  const [proposals, profile] = await Promise.all([listWorkspaceProposals(context.workspaceId), getWorkspaceMemberProfile(context)]);
  return <AppShell active="dashboard" profile={profile}>
    <main className="workspace-page">
      <div className="workspace-page-heading">
        <div><p className="ui-kicker">Workspace / Proposals</p><h1 className="ui-page-title">Your proposals<span className="ui-count">{String(proposals.length).padStart(2, "0")}</span></h1></div>
        <Link href="/proposals/new" className="button button-dark"><Plus />New proposal</Link>
      </div>
      <div className="workspace-collection-bar"><h2 id="proposal-list-title">All proposals</h2><span>Last updated ↓</span></div>
      <section aria-labelledby="proposal-list-title">
        {proposals.length === 0 ? <div className="workspace-empty">
          <span className="workspace-empty-symbol" aria-hidden="true">＋</span>
          <h2>No proposals yet.</h2><p>Start with a client and an idea. Shape the details as you go.</p>
          <Link href="/proposals/new" className="button button-dark"><Plus />Create your first proposal</Link>
        </div> : <div className="proposal-grid">{proposals.map((proposal, index) => (
          <article key={proposal.id} className="proposal-tile">
            <Link href={`/proposals/${proposal.id}/preview?edit=1`} className={`proposal-tile-canvas proposal-tile-variant-${index % 3}`} aria-label={`Edit ${proposal.title} on page`}>
              <div className="proposal-tile-paper"><span className="proposal-tile-number">Proposal / {String(index + 1).padStart(2, "0")}</span><h3>{proposal.title}</h3><span className="proposal-tile-client">Prepared for<br /><strong>{proposal.clientName}</strong></span></div>
              <span className="proposal-tile-open"><ArrowUpRight /></span>
            </Link>
            <div className="proposal-tile-details">
              <div className="flex min-w-0 items-center justify-between gap-3"><h3 className="truncate text-sm">{proposal.title}</h3><span className="ui-status" data-status={proposal.currentDecision ?? proposal.status}>{(proposal.currentDecision ?? proposal.status).toLowerCase()}</span></div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ui-muted"><span>{proposal.clientName}</span><span>{dateFormatter.format(proposal.updatedAt)}</span></div>
              <div className="proposal-tile-actions"><span className="text-xs text-ui-muted">{proposal.currentRevisionNumber ? `Revision ${proposal.currentRevisionNumber}` : "Unpublished draft"}</span><div className="flex gap-4"><Link target="_blank" rel="noopener noreferrer" href={`/proposals/${proposal.id}/preview`} className="text-link text-xs"><Eye />Preview</Link><Link href={`/proposals/${proposal.id}/edit`} className="text-link text-xs">Edit<ArrowUpRight /></Link></div></div>
            </div>
          </article>
        ))}</div>}
      </section>
    </main>
  </AppShell>;
}
