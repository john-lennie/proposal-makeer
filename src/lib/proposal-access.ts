import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { hashPassword, verifyPassword } from "better-auth/crypto";

export const PROPOSAL_ACCESS_SECONDS = 24 * 60 * 60;
export function validateProposalPassword(password: unknown): password is string {
  return typeof password === "string" && password.length >= 12 && password.length <= 128;
}
export async function hashProposalPassword(password: string): Promise<string> {
  if (!validateProposalPassword(password)) throw new Error("Use a password between 12 and 128 characters.");
  return hashPassword(password);
}
export async function verifyProposalPassword(hash: string, password: string): Promise<boolean> {
  if (!validateProposalPassword(password)) return false;
  try { return await verifyPassword({ hash, password }); } catch { return false; }
}
function signature(value: string): string {
  const secret = process.env.BETTER_AUTH_SECRET?.trim();
  if (!secret || secret.length < 32) throw new Error("BETTER_AUTH_SECRET is required for proposal access.");
  return createHmac("sha256", secret).update(`forthway:proposal-access:v1:${value}`).digest("base64url");
}
export function proposalAccessCookieName(proposalId: string): string { return `forthway-proposal-${proposalId}`; }
export function createProposalAccessToken(proposalId: string, revisionId: string, passwordHash: string, now = Date.now()): string {
  const expires = Math.floor(now / 1000) + PROPOSAL_ACCESS_SECONDS;
  return `${expires}.${signature(`${proposalId}:${revisionId}:${passwordHash}:${expires}`)}`;
}
export function verifyProposalAccessToken(proposalId: string, revisionId: string, passwordHash: string | null | undefined, candidate: unknown, now = Date.now()): boolean {
  if (!passwordHash || typeof candidate !== "string" || !/^\d{10}\.[A-Za-z0-9_-]{43}$/.test(candidate)) return false;
  const [expires, provided] = candidate.split(".");
  if (Number(expires) <= Math.floor(now / 1000) || Number(expires) > Math.floor(now / 1000) + PROPOSAL_ACCESS_SECONDS) return false;
  const expected = signature(`${proposalId}:${revisionId}:${passwordHash}:${expires}`);
  return timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
}
export function proposalUnlockRateKey(proposalId: string, source: string): string {
  return `forthway-proposal-unlock:${signature(`${proposalId}:${source}`)}`;
}
