import { and, eq, isNull, sql } from "drizzle-orm";
import { database } from "@/db/client";
import { proposals, proposalRevisions, verifications } from "@/db/schema";
import { hashProposalPassword, proposalUnlockRateKey, validateProposalPassword } from "@/lib/proposal-access";
import type { DraftMutationResult } from "@/data/proposal-drafts";

export async function saveProposalPassword(input: { workspaceId: string; userId: string; proposalId: string; expectedUpdatedAt: string; enabled: boolean; password: string }): Promise<DraftMutationResult & { publishedSlug?: string }> {
  const row = await database.select({ enabled: proposals.passwordProtectionEnabled, hash: proposals.passwordHash, revisionId: proposals.currentPublishedRevisionId })
    .from(proposals).where(and(eq(proposals.id, input.proposalId), eq(proposals.workspaceId, input.workspaceId), isNull(proposals.deletedAt))).limit(1).then((rows) => rows[0]);
  if (!row) return { status: "not_found", message: "Proposal not found." };
  if (input.enabled && ((input.password !== "" && !validateProposalPassword(input.password)) || (!row.hash && !input.password))) return { status: "invalid", message: "Use a password between 12 and 128 characters." };
  const passwordHash = input.enabled ? input.password ? await hashProposalPassword(input.password) : row.hash : null;
  const updatedAt = new Date();
  const updated = await database.update(proposals).set({ passwordProtectionEnabled: input.enabled, passwordHash, updatedAt, lastEditedByUserId: input.userId })
    .where(and(eq(proposals.id, input.proposalId), eq(proposals.workspaceId, input.workspaceId), isNull(proposals.deletedAt), sql`date_trunc('milliseconds', ${proposals.updatedAt}) = ${input.expectedUpdatedAt}::timestamptz`)).returning({ id: proposals.id });
  if (!updated.length) return { status: "conflict", message: "This proposal changed in another session. Refresh before saving again." };
  const revision = row.revisionId ? await database.select({ slug: proposalRevisions.slugSnapshot }).from(proposalRevisions).where(eq(proposalRevisions.id, row.revisionId)).limit(1).then((rows) => rows[0]) : undefined;
  return { status: "ok", updatedAt: updatedAt.toISOString(), ...(revision ? { publishedSlug: revision.slug } : {}) };
}

/** Persistent counters use the existing expiring verification store in a separate namespace.
 * Advisory transaction locks make counters work across serverless instances. */
export async function consumeProposalUnlockAttempt(proposalId: string, source: string, now = new Date()): Promise<boolean> {
  return database.transaction(async (transaction) => {
    for (const [key, limit] of [[proposalUnlockRateKey(proposalId, "all"), 100], [proposalUnlockRateKey(proposalId, `source:${source}`), 10]] as const) {
      await transaction.execute(sql`select pg_advisory_xact_lock(hashtextextended(${key}, 0))`);
      const row = await transaction.select().from(verifications).where(eq(verifications.identifier, key)).limit(1).then((rows) => rows[0]);
      const active = row && row.expiresAt > now;
      const count = active ? Number(row.value) + 1 : 1;
      const expiresAt = active ? row.expiresAt : new Date(now.getTime() + 15 * 60 * 1000);
      if (row) await transaction.update(verifications).set({ value: String(count), expiresAt, updatedAt: now }).where(eq(verifications.id, row.id));
      else await transaction.insert(verifications).values({ identifier: key, value: String(count), expiresAt });
      if (!Number.isSafeInteger(count) || count > limit) return false;
    }
    return true;
  });
}
