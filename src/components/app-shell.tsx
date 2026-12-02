import Link from "next/link";
import type { ReactNode } from "react";
import { signOutAction } from "@/app/auth/actions";
import { Skeleton } from "@/components/skeleton";
import { Mark, Plus } from "@/components/icons";

interface AppShellProps {
  children: ReactNode;
  active?: "dashboard" | "brand";
  profileLoading?: boolean;
  profile?: { name: string; email: string; avatarUrl: string | null } | null;
}

export function AppShell({ children, active, profile, profileLoading = false }: AppShellProps) {
  const initials = profile?.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
  return (
    <div className="ui-shell ui-light workspace-shell">
      <header className="workspace-menubar">
        <Link href="/" className="workspace-wordmark" aria-label="Forthway home"><Mark className="size-5" />Forthway<span className="workspace-product">Proposal workspace</span></Link>
        <div className="flex items-center gap-4 text-xs">
          {profileLoading && <span className="flex items-center gap-4" aria-label="Loading profile"><Skeleton className="hidden h-3 w-36 sm:block" /><Skeleton className="size-6" /></span>}
          {profile && <><span className="hidden text-ui-muted sm:inline">{profile.email}</span><span className="workspace-avatar" title={profile.name}>{initials}</span><form action={signOutAction}><button type="submit" className="text-link">Sign out</button></form></>}
        </div>
      </header>
      <div className="workspace-body">
        <aside className="workspace-sidebar">
          <div className="workspace-sidebar-label"><span className="workspace-indicator" />Your workspace</div>
          <nav aria-label="Application navigation" className="workspace-nav">
            <Link href="/dashboard" aria-current={active === "dashboard" ? "page" : undefined}><span aria-hidden="true">▦</span>Proposals</Link>
            <Link href="/settings/brand" aria-current={active === "brand" ? "page" : undefined}><span aria-hidden="true">Aa</span>Brand settings</Link>
          </nav>
          <Link href="/proposals/new" className="workspace-create"><Plus />New proposal</Link>
          <p className="workspace-sidebar-note">A space for work<br />worth sharing.</p>
          <div className="workspace-sidebar-footer"><span className="workspace-indicator" />Private workspace</div>
        </aside>
        <div className="workspace-content">{children}</div>
      </div>
    </div>
  );
}
