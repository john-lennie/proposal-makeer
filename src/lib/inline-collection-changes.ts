import type { ProposalSectionContent } from "@/db/types";
import { inlineCollectionField, inlineCollections, updateInlineCollection, type CollectionOperation } from "@/lib/inline-collections";
import { updateInlineField } from "@/lib/inline-proposal";

export type CollectionChange = { kind: "field"; path: string; value: string } | { kind: "structure"; operation: CollectionOperation };
export type CollectionDraft = { content: ProposalSectionContent; changes: CollectionChange[] };

/** Retain unfinished text locally. Only allow names/text exposed by the item manager. */
export function updateCollectionText(section: ProposalSectionContent, path: unknown, value: unknown) {
  if (typeof path !== "string") return { success: false as const, message: "Invalid item text." };
  const field = inlineCollections(section).flatMap((collection) => collection.entries.map((_, index) => inlineCollectionField(section, collection.path, index))).find((field) => field?.path === path);
  if (!field || typeof value !== "string" || value.length > field.maxLength) return { success: false as const, message: "Invalid item text." };
  const content = structuredClone(section);
  const keys = field.path.split(".");
  let target = content as unknown as Record<string, unknown>;
  for (const key of keys.slice(0, -1)) target = target[key] as Record<string, unknown>;
  target[keys[keys.length - 1]] = value;
  return { success: true as const, data: content };
}

/** Coalesce typing in the same field, retaining ordering around structural changes. */
export function stageCollectionChange(draft: CollectionDraft, change: CollectionChange): CollectionDraft {
  const result = change.kind === "field" ? updateCollectionText(draft.content, change.path, change.value) : updateInlineCollection(draft.content, change.operation);
  if (!result.success) return draft;
  const changes = [...draft.changes];
  let previous = -1;
  if (change.kind === "field") {
    for (let index = changes.length - 1; index >= 0; index--) {
      const entry = changes[index];
      if (entry.kind === "structure") break;
      if (entry.path === change.path) { previous = index; break; }
    }
  }
  if (previous >= 0) changes[previous] = change;
  else changes.push(change);
  return { content: result.data, changes };
}

/** Replay against the authorized persisted section, then validate final text atomically. */
export function applyCollectionChanges(section: ProposalSectionContent, input: unknown):
  | { success: true; data: ProposalSectionContent }
  | { success: false; message: string } {
  if (!Array.isArray(input) || !input.length || input.length > 500) return { success: false, message: "Use between 1 and 500 item changes per save." };
  let content = structuredClone(section);
  for (const change of input) {
    if (!change || typeof change !== "object") return { success: false, message: "Invalid item change." };
    const result = change.kind === "field" ? updateCollectionText(content, change.path, change.value) : change.kind === "structure" ? updateInlineCollection(content, change.operation) : { success: false as const, message: "Invalid item change." };
    if (!result.success) return result;
    content = result.data;
  }
  // Validate final values, so an unfinished field can be revisited before Save.
  for (const collection of inlineCollections(content)) {
    for (let index = 0; index < collection.entries.length; index++) {
      const field = inlineCollectionField(content, collection.path, index);
      if (!field) return { success: false, message: "This item cannot be edited." };
      const result = updateInlineField(content, field.path, field.value);
      if (!result.success) return result;
      content = result.data;
    }
  }
  return { success: true, data: content };
}
