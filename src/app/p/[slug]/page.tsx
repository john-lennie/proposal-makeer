import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { ProposalUnlockForm } from "@/components/proposal-unlock-form";
import { proposalAccessCookieName, verifyProposalAccessToken } from "@/lib/proposal-access";
import { cache } from "react";

import { StructuredProposalDocument } from "@/components/structured-proposal-document";
import { ProposalResponseForm } from "@/components/proposal-response-form";
import { PublicProposalNav } from "@/components/public-proposal-nav";
import { getPublishedProposalBySlug } from "@/data/proposals";
import { parseProposalContentSnapshot, selectPublicProposal } from "@/lib/published-proposal";
import { verifyProposalResponseToken } from "@/lib/proposal-response-token";

interface PublicProposalPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ response?: string | string[] }>;
}

export const dynamic = "force-dynamic";

const getPublicProposal = cache(async (slug: string) => {
  const publishedRevision = await getPublishedProposalBySlug(slug);
  const valid = selectPublicProposal(publishedRevision, new Date(), true);
  let locked = false;
  if (valid && publishedRevision?.passwordProtected) {
    const accessToken = (await cookies()).get(proposalAccessCookieName(publishedRevision.proposalId))?.value;
    locked = !verifyProposalAccessToken(publishedRevision.proposalId, publishedRevision.revisionId, publishedRevision.passwordHash, accessToken);
  }
  return { publishedRevision, proposal: locked ? null : valid, locked };
});

export async function generateMetadata({
  params,
}: PublicProposalPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { proposal, locked } = await getPublicProposal(slug);
  if (locked) return { title: "Private proposal — Forthway", robots: { index: false, follow: false } };

  if (!proposal) {
    return {
      title: "Proposal not found — Forthway",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${proposal.title} — ${proposal.company}`,
    description: `A proposal prepared for ${proposal.client} by ${proposal.company}.`,
    robots: { index: false, follow: false },
  };
}

export default async function PublicProposalPage({
  params,
  searchParams,
}: PublicProposalPageProps) {
  const { slug } = await params;
  const { response } = await searchParams;
  const { proposal, publishedRevision, locked } = await getPublicProposal(slug);
  if (locked) return <ProposalUnlockForm slug={slug} responseToken={typeof response === "string" && /^[A-Za-z0-9_-]{43}$/.test(response) ? response : undefined} />;

  const snapshot = parseProposalContentSnapshot(publishedRevision?.content);
  if (!proposal || !snapshot) {
    notFound();
  }

  const responseToken =
    typeof response === "string" &&
    publishedRevision &&
    verifyProposalResponseToken(publishedRevision.revisionId, response)
      ? response
      : undefined;

  return (
    <main>
      <PublicProposalNav proposal={proposal} theme={snapshot.theme} />
      <StructuredProposalDocument
        snapshot={snapshot}
        revisionLabel={`Acceptance applies to revision ${proposal.revision}.`}
        responseForm={
          <ProposalResponseForm
            slug={slug}
            acceptLabel={proposal.acceptLabel}
            declineLabel={proposal.declineLabel}
            currentDecision={
              proposal.status === "accepted"
                ? "ACCEPTED"
                : proposal.status === "declined"
                  ? "DECLINED"
                  : undefined
            }
            responseToken={responseToken}
          />
        }
      />
    </main>
  );
}
