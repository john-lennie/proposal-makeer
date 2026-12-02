"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";

import { redirect } from "next/navigation";
import { getPublishedProposalBySlug } from "@/data/proposals";
import { consumeProposalUnlockAttempt } from "@/data/proposal-access";
import { selectPublicProposal } from "@/lib/published-proposal";
import { createProposalAccessToken, proposalAccessCookieName, PROPOSAL_ACCESS_SECONDS, verifyProposalPassword } from "@/lib/proposal-access";
import { recordPublicProposalResponse } from "@/data/proposal-responses";
import { hashProposalResponseMetadata } from "@/lib/proposal-response-token";

export interface ProposalResponseActionState {
  status: "idle" | "success" | "error";
  message: string;
  decision?: "ACCEPTED" | "DECLINED";
}

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function respondToProposalAction(
  _state: ProposalResponseActionState,
  formData: FormData,
): Promise<ProposalResponseActionState> {
  const slug = text(formData, "slug");
  const decision = text(formData, "decision");
  const responseToken = text(formData, "responseToken");
  const respondentName = text(formData, "respondentName");
  const respondentEmail = text(formData, "respondentEmail").toLowerCase();
  const confirmed = text(formData, "confirmed");
  const website = text(formData, "website");

  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    (decision !== "ACCEPTED" && decision !== "DECLINED") ||
    !/^[A-Za-z0-9_-]{43}$/.test(responseToken) ||
    respondentName.length < 2 ||
    respondentName.length > 160 ||
    respondentEmail.length > 320 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(respondentEmail) ||
    confirmed !== "yes" ||
    website !== ""
  ) {
    return { status: "error", message: "Invalid proposal response." };
  }

  try {
    const requestHeaders = await headers();
    const forwardedFor = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
    const userAgent = requestHeaders.get("user-agent")?.slice(0, 500);
    const published = await getPublishedProposalBySlug(slug);
    const accessToken = published?.passwordProtected ? (await cookies()).get(proposalAccessCookieName(published.proposalId))?.value : undefined;
    const result = await recordPublicProposalResponse({
      accessToken,
      slug,
      decision,
      responseToken,
      respondentName,
      respondentEmail,
      ...(forwardedFor
        ? { sourceIpHash: hashProposalResponseMetadata(forwardedFor) }
        : {}),
      ...(userAgent ? { userAgent } : {}),
    });

    if (result.status === "not_found" || result.status === "unavailable") {
      return { status: "error", message: result.message };
    }

    revalidatePath(`/p/${slug}`);
    const accepted = result.decision === "ACCEPTED";
    return {
      status: "success",
      decision: result.decision,
      message:
        result.status === "already_recorded"
          ? `This proposal was already ${accepted ? "accepted" : "declined"}.`
          : `Proposal ${accepted ? "accepted" : "declined"}. Your response has been recorded.`,
    };
  } catch {
    return {
      status: "error",
      message: "Your response could not be recorded. Please try again.",
    };
  }
}


export interface ProposalUnlockState { status: "idle" | "error"; message: string }
export async function unlockProposalAction(_state: ProposalUnlockState, formData: FormData): Promise<ProposalUnlockState> {
  const slug = text(formData, "slug");
  const password = formData.get("password");
  const responseToken = text(formData, "responseToken");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 120 || typeof password !== "string" || password.length > 128) return { status: "error", message: "The proposal could not be unlocked." };
  try {
    const published = await getPublishedProposalBySlug(slug);
    if (!published || !selectPublicProposal(published, new Date(), true)) return { status: "error", message: "This proposal is not available." };
    if (published.passwordProtected) {
      const requestHeaders = await headers();
      const source = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
      if (!await consumeProposalUnlockAttempt(published.proposalId, source)) return { status: "error", message: "Too many attempts. Please try again in 15 minutes." };
      if (!published.passwordHash || !await verifyProposalPassword(published.passwordHash, password)) return { status: "error", message: "The password is incorrect. Please try again." };
      (await cookies()).set(proposalAccessCookieName(published.proposalId), createProposalAccessToken(published.proposalId, published.revisionId, published.passwordHash), {
        httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/p", maxAge: PROPOSAL_ACCESS_SECONDS,
      });
    }
  } catch {
    return { status: "error", message: "The proposal could not be unlocked. Please try again." };
  }
  // Only this proposal's relative URL is allowed; keep the revision-bound response link.
  redirect(`/p/${slug}${/^[A-Za-z0-9_-]{43}$/.test(responseToken) ? `?response=${encodeURIComponent(responseToken)}` : ""}`);
}
