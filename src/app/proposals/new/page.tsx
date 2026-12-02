import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { ArrowLeft } from "@/components/icons";
import { NewProposalForm } from "@/components/new-proposal-form";
import { requireWorkspaceMember } from "@/lib/authorization";

export const metadata = {
  title: "New proposal — Forthway",
};

export default async function NewProposalPage() {
  await requireWorkspaceMember();

  return (
    <AppShell>
      <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 lg:py-16">
        <Link href="/dashboard" className="text-link text-sm">
          <ArrowLeft /> Back to proposals
        </Link>
        <div className="mt-12">
          <p className="eyebrow text-ui-accent">New proposal</p>
          <h1 className="ui-page-title">
            Start with the essential details.
          </h1>
          <p className="mt-5 max-w-xl leading-7 text-ui-muted">
            We’ll create a polished structure you can shape in the editor.
          </p>
        </div>
        <div className="mt-10">
          <NewProposalForm />
        </div>
      </main>
    </AppShell>
  );
}
