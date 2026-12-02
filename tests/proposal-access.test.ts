import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createProposalAccessToken, hashProposalPassword, PROPOSAL_ACCESS_SECONDS, validateProposalPassword, verifyProposalAccessToken, verifyProposalPassword } from "@/lib/proposal-access";

beforeEach(() => { vi.stubEnv("BETTER_AUTH_SECRET", "test-proposal-access-secret-at-least-32-characters"); });
afterEach(() => { vi.unstubAllEnvs(); });

describe("proposal passwords and unlock grants", () => {
  test("password hashes are salted and verify exact passwords", async () => {
    const password = "A private client password";
    const first = await hashProposalPassword(password);
    const second = await hashProposalPassword(password);
    expect(first).not.toBe(password);
    expect(first).not.toBe(second);
    expect(await verifyProposalPassword(first, password)).toBe(true);
    expect(await verifyProposalPassword(first, "Another private password")).toBe(false);
    expect(await verifyProposalPassword("malformed", password)).toBe(false);
  });
  test.each(["", "short", "a".repeat(129), null, 123])("rejects invalid password input: %j", (password) => { expect(validateProposalPassword(password)).toBe(false); });
  test("grants are scoped to the proposal, current revision and password hash", () => {
    const now = Date.now();
    const token = createProposalAccessToken("proposal-a", "revision-a", "hash-a", now);
    expect(verifyProposalAccessToken("proposal-a", "revision-a", "hash-a", token, now)).toBe(true);
    expect(verifyProposalAccessToken("proposal-b", "revision-a", "hash-a", token, now)).toBe(false);
    expect(verifyProposalAccessToken("proposal-a", "revision-b", "hash-a", token, now)).toBe(false);
    expect(verifyProposalAccessToken("proposal-a", "revision-a", "hash-b", token, now)).toBe(false);
    expect(verifyProposalAccessToken("proposal-a", "revision-a", null, token, now)).toBe(false);
    expect(verifyProposalAccessToken("proposal-a", "revision-a", "hash-a", `${token.slice(0, -1)}!`, now)).toBe(false);
  });
  test("expired and forged future grants are rejected", () => {
    const now = Date.now();
    const token = createProposalAccessToken("a", "r", "h", now);
    expect(verifyProposalAccessToken("a", "r", "h", token, now + PROPOSAL_ACCESS_SECONDS * 1000)).toBe(false);
    expect(verifyProposalAccessToken("a", "r", "h", token.replace(/^\d+/, "9999999999"), now)).toBe(false);
    expect(verifyProposalAccessToken("a", "r", "h", undefined, now)).toBe(false);
  });
  test("rotating the application secret invalidates existing grants", () => {
    const token = createProposalAccessToken("a", "r", "h");
    vi.stubEnv("BETTER_AUTH_SECRET", "another-test-secret-of-at-least-32-characters");
    expect(verifyProposalAccessToken("a", "r", "h", token)).toBe(false);
  });
});
