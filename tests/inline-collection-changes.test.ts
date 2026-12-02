import { describe, expect, test } from "vitest";
import { applyCollectionChanges, stageCollectionChange, type CollectionDraft } from "@/lib/inline-collection-changes";
import { createDefaultProposalSections } from "@/lib/draft-proposal";
import { inlineCollectionField, inlineCollections } from "@/lib/inline-collections";

const sections = createDefaultProposalSections("Project", "Client");
function draft(type = "objectives"): CollectionDraft {
  return { content: sections.find((section) => section.type === type)!, changes: [] };
}

describe("atomic accordion saves", () => {
  test.each(["objectives", "terms", "scope", "deliverables", "timeline", "pricing"])("saves multiple %s names together", (type) => {
    const original = draft(type);
    const path = inlineCollections(original.content)[0].path;
    let local = stageCollectionChange(original, { kind: "structure", operation: { path, action: "add" } });
    for (let index = 0; index < 2; index++) {
      const field = inlineCollectionField(local.content, path, index)!;
      local = stageCollectionChange(local, { kind: "field", path: field.path, value: `Updated ${index + 1}` });
    }
    const saved = applyCollectionChanges(original.content, local.changes);
    expect(saved.success && inlineCollections(saved.data)[0].entries).toEqual(["Updated 1", "Updated 2"]);
    expect(inlineCollections(original.content)[0].entries).toHaveLength(1);
  });
  test("retains edits across field switches and coalesces repeated typing", () => {
    let local = stageCollectionChange(draft(), { kind: "structure", operation: { path: "items", action: "add" } });
    local = stageCollectionChange(local, { kind: "field", path: "items.0.text", value: "First" });
    local = stageCollectionChange(local, { kind: "field", path: "items.1.text", value: "Second" });
    local = stageCollectionChange(local, { kind: "field", path: "items.0.text", value: "Revisited" });
    expect(local.changes).toHaveLength(3);
    const saved = applyCollectionChanges(draft().content, local.changes);
    expect(saved.success && inlineCollections(saved.data)[0].entries).toEqual(["Revisited", "Second"]);
  });
  test("allows temporarily empty text and validates the final value", () => {
    let local = stageCollectionChange(draft(), { kind: "field", path: "items.0.text", value: "" });
    local = stageCollectionChange(local, { kind: "structure", operation: { path: "items", action: "add" } });
    expect(applyCollectionChanges(draft().content, local.changes).success).toBe(false);
    local = stageCollectionChange(local, { kind: "field", path: "items.0.text", value: "Fixed" });
    expect(applyCollectionChanges(draft().content, local.changes).success).toBe(true);
  });
  test("edits stay associated with their rows through reordering and removal", () => {
    let local = stageCollectionChange(draft(), { kind: "structure", operation: { path: "items", action: "add" } });
    local = stageCollectionChange(local, { kind: "field", path: "items.1.text", value: "Keep this" });
    local = stageCollectionChange(local, { kind: "structure", operation: { path: "items", action: "up", index: 1 } });
    local = stageCollectionChange(local, { kind: "structure", operation: { path: "items", action: "remove", index: 1 } });
    const saved = applyCollectionChanges(draft().content, local.changes);
    expect(saved.success && inlineCollections(saved.data)[0].entries).toEqual(["Keep this"]);
  });
  test("scope names and nested inclusions save in the same batch", () => {
    let local = stageCollectionChange(draft("scope"), { kind: "field", path: "items.0.title", value: "Strategy" });
    local = stageCollectionChange(local, { kind: "field", path: "items.0.includes.0", value: "Research" });
    const saved = applyCollectionChanges(draft("scope").content, local.changes);
    expect(saved.success && inlineCollections(saved.data).map((collection) => collection.entries)).toEqual([["Strategy"], ["Research"]]);
  });
  test.each([null, [], [{ kind: "field", path: "id", value: "changed" }], [{ kind: "field", path: "items.0.id", value: "changed" }], [{ kind: "field", path: "__proto__.polluted", value: "x" }], [{ kind: "unknown" }], Array(501).fill({ kind: "field", path: "items.0.text", value: "x" })])("rejects invalid batches without mutating persisted content", (changes) => {
    const original = draft().content;
    const before = structuredClone(original);
    expect(applyCollectionChanges(original, changes).success).toBe(false);
    expect(original).toEqual(before);
  });
});
