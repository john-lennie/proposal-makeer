import type { Metadata } from "next";
import Link from "next/link";
import { PublicProposalNav } from "@/components/public-proposal-nav";
import { StructuredProposalDocument } from "@/components/structured-proposal-document";
import { exampleProposal } from "@/lib/example-proposal";
import { demoProposal } from "@/lib/proposal";

export const metadata: Metadata = {
  title: "Example proposal — Forthway",
  description: "Explore a fictional proposal built with Forthway.",
};

export default function ExampleProposalPage() {
  return <main>
    <PublicProposalNav proposal={demoProposal} theme={exampleProposal.theme} />
    <StructuredProposalDocument snapshot={exampleProposal} revisionLabel="Example only — responses are disabled." responseForm={
      <div className="mt-10">
        <p className="text-sm leading-6 text-black">This is a fictional example. Create your own proposal to share it with a client.</p>
        <Link href="/proposals/new" className="button proposal-button-primary mt-6">Make a proposal</Link>
      </div>
    } />
  </main>;
}
