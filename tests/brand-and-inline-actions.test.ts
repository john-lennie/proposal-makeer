import { beforeEach, describe, expect, test, vi } from "vitest";

const mocks = vi.hoisted(() => ({ member: vi.fn(), saveBrand: vi.fn(), getSection: vi.fn(), updateSection: vi.fn() }));
vi.mock("@/lib/authorization", () => ({ requireWorkspaceMember: mocks.member }));
vi.mock("@/data/brand", () => ({ saveWorkspaceBrand: mocks.saveBrand }));
vi.mock("@/data/proposal-drafts", () => ({ getDraftSection: mocks.getSection, updateDraftSection: mocks.updateSection }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { saveBrandAction } from "@/app/settings/brand/actions";
import { saveInlineFieldAction, saveInlineCollectionAction, saveInlineCollectionChangesAction } from "@/app/proposals/[proposalId]/edit/inline-actions";
import { initialEditorActionState } from "@/lib/action-state";
import { createDefaultSection } from "@/lib/draft-proposal";

const proposalId = "12345678-1234-4234-8234-123456789012";
const sectionId = "12345678-1234-4234-8234-123456789013";
const request = { proposalId, sectionId, path: "title", value: "New title", expectedUpdatedAt: "2026-10-29T12:00:00.000Z" };

beforeEach(() => {
  vi.resetAllMocks();
  mocks.member.mockResolvedValue({ workspaceId: "workspace-a", userId: "user-a", role: "OWNER" });
});
function brandForm() {
  const form = new FormData();
  Object.entries({ workspaceId: "workspace-b", displayName: "Studio", logoAssetUrl: "", accentColor: "#123456", headingStyle: "modern" }).forEach(([key, value]) => form.set(key, value));
  return form;
}

describe("brand and direct-edit permissions", () => {
  test("brand writes use the authenticated workspace, never a submitted workspace", async () => {
    mocks.saveBrand.mockResolvedValue(true);
    expect((await saveBrandAction(initialEditorActionState, brandForm())).status).toBe("saved");
    expect(mocks.saveBrand).toHaveBeenCalledWith("workspace-a", expect.objectContaining({ displayName: "Studio" }));
  });
  test("ordinary members cannot change workspace branding", async () => {
    mocks.member.mockResolvedValue({ workspaceId: "workspace-a", userId: "user-a", role: "MEMBER" });
    expect((await saveBrandAction(initialEditorActionState, brandForm())).status).toBe("error");
    expect(mocks.saveBrand).not.toHaveBeenCalled();
  });
  test("brand validation runs before persistence", async () => {
    const form = brandForm(); form.set("logoAssetUrl", "javascript:alert(1)");
    expect((await saveBrandAction(initialEditorActionState, form)).status).toBe("error");
    expect(mocks.saveBrand).not.toHaveBeenCalled();
  });
  test("a section outside the authenticated workspace cannot be changed", async () => {
    mocks.getSection.mockResolvedValue(null);
    expect((await saveInlineFieldAction(request)).status).toBe("error");
    expect(mocks.getSection).toHaveBeenCalledWith("workspace-a", proposalId, sectionId);
    expect(mocks.updateSection).not.toHaveBeenCalled();
  });
  test("saves preserve workspace scope, actor, and optimistic concurrency token", async () => {
    mocks.getSection.mockResolvedValue({ content: createDefaultSection("text", { title: "Proposal", clientName: "Client" }) });
    mocks.updateSection.mockResolvedValue({ status: "ok", updatedAt: "2026-10-29T12:01:00.000Z" });
    expect((await saveInlineFieldAction(request)).status).toBe("saved");
    expect(mocks.updateSection).toHaveBeenCalledWith(expect.objectContaining({ workspaceId: "workspace-a", userId: "user-a", expectedUpdatedAt: request.expectedUpdatedAt, content: expect.objectContaining({ title: "New title" }) }));
  });
  test("stale drafts return a conflict without reporting success", async () => {
    mocks.getSection.mockResolvedValue({ content: createDefaultSection("text", { title: "Proposal", clientName: "Client" }) });
    mocks.updateSection.mockResolvedValue({ status: "conflict", message: "Refresh before saving." });
    expect(await saveInlineFieldAction(request)).toEqual({ status: "conflict", message: "Refresh before saving." });
  });
});


describe("on-page collection permissions and concurrency", () => {
  const collectionRequest = { proposalId, sectionId, operation: { path: "items", action: "add" as const }, expectedUpdatedAt: request.expectedUpdatedAt };
  test("foreign sections cannot be structurally edited", async () => {
    mocks.getSection.mockResolvedValue(null);
    expect((await saveInlineCollectionAction(collectionRequest)).status).toBe("error");
    expect(mocks.getSection).toHaveBeenCalledWith("workspace-a", proposalId, sectionId);
    expect(mocks.updateSection).not.toHaveBeenCalled();
  });
  test("returns the canonical saved rows and passes the actor and draft version to persistence", async () => {
    const content = createDefaultSection("objectives", { title: "Proposal", clientName: "Client" });
    mocks.getSection.mockResolvedValue({ content });
    mocks.updateSection.mockResolvedValue({ status: "ok", updatedAt: "2026-10-29T12:01:00.000Z" });
    const result = await saveInlineCollectionAction(collectionRequest);
    expect(result.status).toBe("saved");
    expect(result.content?.type === "objectives" && result.content.items).toHaveLength(2);
    expect(mocks.updateSection).toHaveBeenCalledWith(expect.objectContaining({ workspaceId: "workspace-a", userId: "user-a", expectedUpdatedAt: request.expectedUpdatedAt, content: result.content }));
  });
  test("a stale version returns a conflict without new client content", async () => {
    mocks.getSection.mockResolvedValue({ content: createDefaultSection("objectives", { title: "Proposal", clientName: "Client" }) });
    mocks.updateSection.mockResolvedValue({ status: "conflict", message: "Refresh before saving." });
    expect(await saveInlineCollectionAction(collectionRequest)).toEqual({ status: "conflict", message: "Refresh before saving." });
  });
  test("invalid collection paths do not reach persistence", async () => {
    mocks.getSection.mockResolvedValue({ content: createDefaultSection("objectives", { title: "Proposal", clientName: "Client" }) });
    expect((await saveInlineCollectionAction({ ...collectionRequest, operation: { path: "items.0.id", action: "add" } })).status).toBe("error");
    expect(mocks.updateSection).not.toHaveBeenCalled();
  });
});


describe("atomic item-save permissions", () => {
  const batch = { proposalId, sectionId, expectedUpdatedAt: request.expectedUpdatedAt, changes: [{ kind: "field" as const, path: "items.0.text", value: "Updated objective" }] };
  test("batch writes remain scoped to the authenticated workspace", async () => {
    mocks.getSection.mockResolvedValue(null);
    expect((await saveInlineCollectionChangesAction(batch)).status).toBe("error");
    expect(mocks.getSection).toHaveBeenCalledWith("workspace-a", proposalId, sectionId);
    expect(mocks.updateSection).not.toHaveBeenCalled();
  });
  test("any invalid final item rejects the entire batch before persistence", async () => {
    const content = createDefaultSection("objectives", { title: "Proposal", clientName: "Client" });
    mocks.getSection.mockResolvedValue({ content });
    const result = await saveInlineCollectionChangesAction({ ...batch, changes: [...batch.changes, { kind: "structure", operation: { path: "items", action: "add" } }, { kind: "field", path: "items.1.text", value: "" }] });
    expect(result.status).toBe("error");
    expect(mocks.updateSection).not.toHaveBeenCalled();
  });
  test("one successful write saves the whole batch with a single version check", async () => {
    mocks.getSection.mockResolvedValue({ content: createDefaultSection("objectives", { title: "Proposal", clientName: "Client" }) });
    mocks.updateSection.mockResolvedValue({ status: "ok", updatedAt: "2026-10-29T12:01:00.000Z" });
    const result = await saveInlineCollectionChangesAction({ ...batch, changes: [...batch.changes, { kind: "structure", operation: { path: "items", action: "add" } }, { kind: "field", path: "items.1.text", value: "Another objective" }] });
    expect(result.status).toBe("saved");
    expect(mocks.updateSection).toHaveBeenCalledTimes(1);
    expect(mocks.updateSection).toHaveBeenCalledWith(expect.objectContaining({ workspaceId: "workspace-a", userId: "user-a", expectedUpdatedAt: batch.expectedUpdatedAt }));
    expect(result.content?.type === "objectives" && result.content.items.map((item) => item.text)).toEqual(["Updated objective", "Another objective"]);
  });
  test("stale batch saves return a conflict and no replacement client content", async () => {
    mocks.getSection.mockResolvedValue({ content: createDefaultSection("objectives", { title: "Proposal", clientName: "Client" }) });
    mocks.updateSection.mockResolvedValue({ status: "conflict", message: "Refresh before saving." });
    expect(await saveInlineCollectionChangesAction(batch)).toEqual({ status: "conflict", message: "Refresh before saving." });
  });
});
