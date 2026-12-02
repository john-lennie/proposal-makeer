import type { Metadata } from "next";
import Link from "next/link";
import { PublicProposalNav } from "@/components/public-proposal-nav";
import { StructuredProposalDocument } from "@/components/structured-proposal-document";
import { exampleProposal } from "@/lib/example-proposal";

export const metadata: Metadata = {
  title: "Example proposal — Forthway",
  description: "Explore a visual identity proposal for Morrow & Moss, a fictional refillable home-care brand.",
};

export default function ExampleProposalPage() {
  return <main>
    <PublicProposalNav proposal={{ company: exampleProposal.provider.displayName, sections: exampleProposal.sections.map((section) => ({ id: section.type === "text" ? "overview" : section.type })) }} theme={exampleProposal.theme} />
    <StructuredProposalDocument snapshot={exampleProposal} revisionLabel="Example only — responses are disabled." responseForm={
      <div className="mt-10">
        <p className="text-sm leading-6 text-black">This is a fictional example. Create your own proposal to share it with a client.</p>
        <Link href="/proposals/new" className="button proposal-button-primary mt-6">Make a proposal</Link>
      </div>
    } />
  </main>;
}
