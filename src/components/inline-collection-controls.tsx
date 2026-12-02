"use client";

import type { ChangeEvent, KeyboardEvent } from "react";
import type { ProposalSectionContent } from "@/db/types";
import { inlineCollectionField, inlineCollections, MAX_INLINE_ITEMS, type CollectionOperation } from "@/lib/inline-collections";

export function InlineCollectionControls({ section, disabled, message, onChange, onTextChange, onSave, dirty = false, saving = false, focusPath }: {
  section: ProposalSectionContent;
  disabled: boolean;
  message: string;
  onChange: (operation: CollectionOperation) => Promise<void>;
  onTextChange: (path: string, value: string) => void;
  onSave: () => Promise<void>;
  dirty?: boolean;
  saving?: boolean;
  focusPath?: string;
}) {
  const collections = inlineCollections(section);
  if (!collections.length) return null;
  return <details className="ui-shell ui-light mt-8 rounded-lg border border-black/10 p-4">
    <summary className="cursor-pointer text-sm text-[#4169e1]">Add, remove, or reorder items</summary>
    <p className="mt-3 text-xs text-black">Edit any items, then choose Save to save all changes in this section together.</p>
    {message && <p className="mt-3 text-xs text-black" role="status">{message}</p>}
    <div className="mt-4 grid gap-6">
      {collections.map((collection, collectionIndex) => <fieldset key={collection.path} disabled={disabled} className="min-w-0">
        <legend className="mb-2 text-sm font-medium text-black">{collection.label}</legend>
        <ol className="grid gap-2">
          {collection.entries.map((label, index) => {
            const field = inlineCollectionField(section, collection.path, index);
            const name = `${collection.itemLabel} ${index + 1}`;
            const fieldProps = field ? {
              value: label,
              maxLength: field.maxLength,
              autoFocus: focusPath === field.path,
              "aria-label": `Edit ${name}`,
              onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onTextChange(field.path, event.target.value),
              onKeyDown: (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && !event.nativeEvent.isComposing) { event.preventDefault(); void onSave(); }
              },
            } : undefined;
            return <li key={index} className="flex flex-wrap items-start gap-2 rounded bg-[#f5f5f5] p-2 text-black">
              <span className="pt-2 text-xs">{index + 1}.</span>
              <div className="min-w-0 flex-1 text-xs">
                {fieldProps ? field?.multiline ? <textarea {...fieldProps} rows={2} /> : <input {...fieldProps} type="text" /> : label}
              </div>
              <div className="flex gap-2 pt-1">
                <button type="button" className="rounded px-2 py-1 text-xs disabled:opacity-40" aria-label={`Move ${name} up`} disabled={disabled || index === 0} onClick={() => void onChange({ path: collection.path, action: "up", index })}>↑</button>
                <button type="button" className="rounded px-2 py-1 text-xs disabled:opacity-40" aria-label={`Move ${name} down`} disabled={disabled || index === collection.entries.length - 1} onClick={() => void onChange({ path: collection.path, action: "down", index })}>↓</button>
                <button type="button" className="text-link text-xs disabled:opacity-40" aria-label={`Remove ${name}`} disabled={disabled || collection.entries.length <= collection.minimum} onClick={() => void onChange({ path: collection.path, action: "remove", index })}>Remove</button>
              </div>
            </li>;
          })}
        </ol>
        <div className="mt-3 flex items-center justify-between gap-3">
          <button type="button" className="button button-light disabled:opacity-40" disabled={disabled || collection.entries.length >= MAX_INLINE_ITEMS} onClick={() => void onChange({ path: collection.path, action: "add" })}>Add {collection.itemLabel}</button>
          {dirty && collectionIndex === collections.length - 1 && <button type="button" className="button button-dark ml-auto disabled:opacity-50" disabled={disabled} onClick={() => void onSave()}>{saving ? "Saving…" : "Save"}</button>}
        </div>
      </fieldset>)}
    </div>
  </details>;
}
