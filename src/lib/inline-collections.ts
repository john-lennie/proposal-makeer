import type { ProposalSectionContent } from "@/db/types";
import { inlineFields, type InlineFieldSpec } from "@/lib/inline-proposal";

export const MAX_INLINE_ITEMS = 100;
export type CollectionOperation = { path: string; action: "add" | "remove" | "up" | "down"; index?: number };
export interface InlineCollection {
  path: string;
  label: string;
  itemLabel: string;
  entries: string[];
  minimum: number;
}

/** Explicit paths prevent structural edits from accessing IDs or arbitrary properties. */
export function inlineCollections(section: ProposalSectionContent): InlineCollection[] {
  const collection = (path: string, label: string, itemLabel: string, entries: string[], minimum = 1): InlineCollection => ({ path, label, itemLabel, entries, minimum });
  switch (section.type) {
    case "objectives": return [collection("items", "Objectives", "objective", section.items.map((item) => item.text))];
    case "terms": return [collection("items", "Terms", "term", section.items.map((item) => item.text))];
    case "deliverables": return [collection("items", "Deliverables", "deliverable", section.items.map((item) => item.title))];
    case "pricing": return [collection("items", "Pricing items", "pricing item", section.items.map((item) => item.label))];
    case "timeline": return [collection("phases", "Timeline phases", "phase", section.phases.map((item) => item.title))];
    case "scope": return [
      collection("items", "Scope items", "scope item", section.items.map((item) => item.title)),
      ...section.items.map((item, index) => collection(`items.${index}.includes`, `Included in ${item.title}`, "included item", item.includes, 0)),
    ];
    default: return [];
  }
}

/** Maps every manageable entry to the same validated field used on the document. */
export function inlineCollectionField(section: ProposalSectionContent, path: string, index: number): InlineFieldSpec | undefined {
  const collection = inlineCollections(section).find((item) => item.path === path);
  if (!collection || !Number.isInteger(index) || index < 0 || index >= collection.entries.length) return undefined;
  let fieldPath: string;
  if (section.type === "scope" && path.endsWith(".includes")) fieldPath = `${path}.${index}`;
  else {
    const property = section.type === "objectives" || section.type === "terms" ? "text" : section.type === "pricing" ? "label" : "title";
    fieldPath = `${path}.${index}.${property}`;
  }
  return inlineFields(section).find((field) => field.path === fieldPath);
}

function newEntry(section: ProposalSectionContent, path: string): unknown {
  if (path.endsWith(".includes")) return "New item";
  const id = crypto.randomUUID();
  switch (section.type) {
    case "objectives": return { id, text: "New objective" };
    case "terms": return { id, text: "New term" };
    case "deliverables": return { id, title: "New deliverable", description: "" };
    case "scope": return { id, title: "New scope item", description: "Describe this area of work.", includes: [] };
    case "timeline": return { id, label: "Next phase", title: "New phase", description: "" };
    case "pricing": return { id, label: "New service", description: "", amountMinor: 0 };
    default: return undefined;
  }
}

export function updateInlineCollection(section: ProposalSectionContent, input: unknown):
  | { success: true; data: ProposalSectionContent }
  | { success: false; message: string } {
  if (!input || typeof input !== "object") return { success: false, message: "Invalid collection update." };
  const operation = input as CollectionOperation;
  const spec = inlineCollections(section).find((item) => item.path === operation.path);
  if (!spec || !["add", "remove", "up", "down"].includes(operation.action)) {
    return { success: false, message: "This collection cannot be edited." };
  }
  if (operation.action === "add" && spec.entries.length >= MAX_INLINE_ITEMS) return { success: false, message: `Use no more than ${MAX_INLINE_ITEMS} items per collection.` };
  if (operation.action !== "add" && (!Number.isInteger(operation.index) || operation.index! < 0 || operation.index! >= spec.entries.length)) return { success: false, message: "Item not found. Refresh before trying again." };
  if (operation.action === "remove" && spec.entries.length <= spec.minimum) return { success: false, message: `Keep at least one ${spec.itemLabel}.` };
  const updated = structuredClone(section);
  // Only the exact paths above can reach this traversal.
  let target: unknown = updated;
  const keys = operation.path.split(".");
  for (const key of keys.slice(0, -1)) target = (target as Record<string, unknown>)[key];
  const parent = target as Record<string, unknown>;
  const key = keys[keys.length - 1];
  const entries = (parent[key] ?? []) as unknown[];
  parent[key] = entries;
  if (operation.action === "add") entries.push(newEntry(section, operation.path));
  else if (operation.action === "remove") entries.splice(operation.index!, 1);
  else {
    const index = operation.index!;
    const destination = index + (operation.action === "up" ? -1 : 1);
    if (destination < 0 || destination >= entries.length) return { success: false, message: "This item cannot move further." };
    [entries[index], entries[destination]] = [entries[destination], entries[index]];
  }
  return { success: true, data: updated };
}
