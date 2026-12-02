import { describe, expect, test } from "vitest";
import { createDefaultProposalSections } from "@/lib/draft-proposal";
import { inlineCollections, inlineCollectionField, MAX_INLINE_ITEMS, updateInlineCollection } from "@/lib/inline-collections";
import { updateInlineField } from "@/lib/inline-proposal";
import { parseProposalContentSnapshot } from "@/lib/published-proposal";
import type { ProposalSectionContent } from "@/db/types";

const sections = createDefaultProposalSections("Project", "Client");
const find = (type: ProposalSectionContent["type"]) => sections.find((section) => section.type === type)!;

function apply(section: ProposalSectionContent, operation: Parameters<typeof updateInlineCollection>[1]) {
  const result = updateInlineCollection(section, operation);
  if (!result.success) throw new Error(result.message);
  return result.data;
}

describe("on-page collection changes", () => {
  test.each(["objectives", "terms", "scope", "deliverables", "timeline", "pricing"] as const)("adds, reorders, and removes %s entries without losing existing content", (type) => {
    const original = find(type);
    const before = structuredClone(original);
    const path = inlineCollections(original)[0].path;
    const added = apply(original, { path, action: "add" });
    expect(inlineCollections(added)[0].entries).toHaveLength(2);
    expect(original).toEqual(before);
    const moved = apply(added, { path, action: "up", index: 1 });
    expect(inlineCollections(moved)[0].entries).toEqual([...inlineCollections(added)[0].entries].reverse());
    const restored = apply(moved, { path, action: "remove", index: 0 });
    expect(restored).toEqual(original);
    const snapshot = { schemaVersion: 1, proposalId: "proposal", title: "Project", client: { name: "Client" }, provider: { displayName: "Studio" }, currency: "CAD", theme: {}, sections: sections.map((item) => item.type === type ? added : item) };
    expect(parseProposalContentSnapshot(snapshot)).not.toBeNull();
  });
  test.each(["objectives", "terms", "scope", "deliverables", "timeline", "pricing"] as const)("new %s entries expose a validated editable name immediately", (type) => {
    const original = find(type);
    const collection = inlineCollections(original)[0];
    const added = apply(original, { path: collection.path, action: "add" });
    const index = inlineCollections(added)[0].entries.length - 1;
    const field = inlineCollectionField(added, collection.path, index);
    expect(field).toBeDefined();
    const changed = updateInlineField(added, field!.path, "Updated item");
    expect(changed.success).toBe(true);
    if (!changed.success) throw new Error("Expected editable entry");
    expect(inlineCollections(changed.data)[0].entries[index]).toBe("Updated item");
  });
  test("new scope inclusions are editable in the manager and invalid collection indices are rejected", () => {
    const added = apply(find("scope"), { path: "items.0.includes", action: "add" });
    const field = inlineCollectionField(added, "items.0.includes", 1);
    expect(field?.path).toBe("items.0.includes.1");
    const changed = updateInlineField(added, field!.path, "Research interviews");
    expect(changed.success && inlineCollections(changed.data)[1].entries[1]).toBe("Research interviews");
    expect(inlineCollectionField(added, "items.0.includes", -1)).toBeUndefined();
    expect(inlineCollectionField(added, "items.0.includes", 99)).toBeUndefined();
    expect(inlineCollectionField(added, "items.0.id", 0)).toBeUndefined();
  });
  test("new rows have distinct IDs and preserve existing IDs, amounts, and metadata", () => {
    const original = find("pricing");
    if (original.type !== "pricing") throw new Error("Expected pricing");
    const section = { ...original, taxLabel: "Tax extra", taxRateBasisPoints: 1300, items: [{ ...original.items[0], amountMinor: 12345, description: "Retain me" }] };
    const added = apply(section, { path: "items", action: "add" });
    if (added.type !== "pricing") throw new Error("Expected pricing");
    expect(added.items[0]).toEqual(section.items[0]);
    expect(added.items[1].id).not.toBe(section.items[0].id);
    expect(added.items[1].amountMinor).toBe(0);
    expect(added.taxRateBasisPoints).toBe(1300);
    expect(added.taxLabel).toBe("Tax extra");
  });
  test("a newly added scope item can be renamed without changing its ID or other content", () => {
    const added = apply(find("scope"), { path: "items", action: "add" });
    if (added.type !== "scope") throw new Error("Expected scope");
    const index = added.items.length - 1;
    const renamed = updateInlineField(added, `items.${index}.title`, "Brand strategy");
    expect(renamed.success).toBe(true);
    if (!renamed.success || renamed.data.type !== "scope") throw new Error("Expected renamed scope");
    expect(renamed.data.items[index]).toEqual({ ...added.items[index], title: "Brand strategy" });
    expect(inlineCollections(renamed.data)[0].entries[index]).toBe("Brand strategy");
    expect(inlineCollections(renamed.data).some((collection) => collection.label === "Included in Brand strategy")).toBe(true);
    expect(added.items[index].title).toBe("New scope item");
  });
  test("scope inclusions can be added to and removed from an empty list", () => {
    const section = find("scope");
    const empty = apply(section, { path: "items.0.includes", action: "remove", index: 0 });
    expect(inlineCollections(empty)[1].entries).toEqual([]);
    const added = apply(empty, { path: "items.0.includes", action: "add" });
    expect(inlineCollections(added)[1].entries).toEqual(["New item"]);
  });
  test("overview body copy stays editable without exposing collection operations", () => {
    const section = find("text");
    expect(inlineCollections(section)).toEqual([]);
    expect(updateInlineCollection(section, { path: "body.blocks", action: "add" }).success).toBe(false);
    expect(updateInlineCollection(section, { path: "body.blocks.0.items", action: "add" }).success).toBe(false);
  });
  test.each([null, {}, { path: "__proto__.polluted", action: "add" }, { path: "items.0.id", action: "add" }, { path: "items", action: "replace" }, { path: "items", action: "remove", index: -1 }, { path: "items", action: "remove", index: 0.5 }, { path: "items", action: "remove", index: 99 }])("rejects invalid operations: %j", (operation) => {
    expect(updateInlineCollection(find("objectives"), operation).success).toBe(false);
  });
  test("protects required last rows and collection size boundaries", () => {
    const section = find("objectives");
    expect(updateInlineCollection(section, { path: "items", action: "remove", index: 0 }).success).toBe(false);
    expect(updateInlineCollection(section, { path: "items", action: "up", index: 0 }).success).toBe(false);
    expect(updateInlineCollection(section, { path: "items", action: "down", index: 0 }).success).toBe(false);
    if (section.type !== "objectives") throw new Error("Expected objectives");
    const full = { ...section, items: Array.from({ length: MAX_INLINE_ITEMS }, (_, index) => ({ id: String(index), text: "Objective" })) };
    expect(updateInlineCollection(full, { path: "items", action: "add" }).success).toBe(false);
  });
});
