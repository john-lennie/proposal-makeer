"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { saveInlineFieldAction, saveInlineCollectionChangesAction } from "@/app/proposals/[proposalId]/edit/inline-actions";
import { StructuredProposalDocument } from "@/components/structured-proposal-document";
import type { EditableProposal } from "@/data/proposal-drafts";
import type { ProposalContentSnapshot, ProposalSectionContent } from "@/db/types";
import { inlineFields, updateInlineField } from "@/lib/inline-proposal";
import { InlineCollectionControls } from "@/components/inline-collection-controls";
import { inlineCollectionField, inlineCollections, type CollectionOperation } from "@/lib/inline-collections";
import { stageCollectionChange, type CollectionDraft, type CollectionChange } from "@/lib/inline-collection-changes";
import { InlineField } from "@/components/inline-field";

export function DirectProposalEditor({ proposal, initiallyEditing = false }: { proposal: EditableProposal; initiallyEditing?: boolean }) {
  const [sections, setSections] = useState(proposal.sections.map(({ id, content }) => ({ ...content, id })));
  const version = useRef(proposal.updatedAt);
  const [editing, setEditing] = useState(initiallyEditing);
  const [activeField, setActiveField] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [collectionDrafts, setCollectionDrafts] = useState<Record<string, CollectionDraft>>({});
  const [focusPath, setFocusPath] = useState<string | undefined>();
  const hasCollectionEdits = Object.keys(collectionDrafts).length > 0;
  const hasUnsavedEdits = Boolean(activeField) || hasCollectionEdits;
  const [collectionSection, setCollectionSection] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const pendingSave = useRef(false);

  useEffect(() => {
    if (!hasUnsavedEdits && !saving) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsavedEdits, saving]);

  const snapshot: ProposalContentSnapshot = {
    schemaVersion: 1, proposalId: proposal.id, title: proposal.title,
    client: { name: proposal.client.name }, currency: proposal.currency, theme: proposal.theme,
    provider: { displayName: proposal.theme.displayName ?? "Your studio", logoAssetUrl: proposal.theme.logoAssetUrl },
    sections,
  };

  async function save(section: ProposalSectionContent, path: string, value: string): Promise<boolean> {
    if (pendingSave.current) return false;
    setCollectionSection(null);
    const validation = updateInlineField(section, path, value);
    if (!validation.success) { setMessage(validation.message); setIsError(true); return false; }
    pendingSave.current = true;
    setSaving(true);
    setIsError(false);
    setMessage("Saving to draft…");
    try {
      const result = await saveInlineFieldAction({ proposalId: proposal.id, sectionId: section.id, path, value, expectedUpdatedAt: version.current });
      setMessage(result.message);
      if (result.status !== "saved" || !result.updatedAt) { setIsError(true); return false; }
      version.current = result.updatedAt;
      setSections((current) => current.map((item) => item.id === section.id ? validation.data : item));
      return true;
    } catch {
      setIsError(true);
      setMessage("We couldn’t save this change. Your edit is still here; try again.");
      return false;
    } finally {
      pendingSave.current = false;
      setSaving(false);
    }
  }

  function stage(section: ProposalSectionContent, change: CollectionChange) {
    if (pendingSave.current || activeField) return;
    setCollectionSection(section.id);
    setIsError(false);
    setMessage("Unsaved item changes. Choose Save to save this section.");
    setCollectionDrafts((current) => {
      const existing = current[section.id] ?? { content: section, changes: [] };
      return { ...current, [section.id]: stageCollectionChange(existing, change) };
    });
  }

  async function changeCollection(section: ProposalSectionContent, operation: CollectionOperation): Promise<void> {
    const current = collectionDrafts[section.id]?.content ?? section;
    if (operation.action === "add") {
      const collection = inlineCollections(current).find((item) => item.path === operation.path);
      // Resolve the field after staging, including the newly appended row.
      const draft = stageCollectionChange({ content: current, changes: [] }, { kind: "structure", operation });
      const field = collection && inlineCollectionField(draft.content, operation.path, collection.entries.length);
      setFocusPath(field ? `${section.id}:${field.path}` : undefined);
    }
    stage(section, { kind: "structure", operation });
  }

  async function saveCollection(section: ProposalSectionContent): Promise<void> {
    const draft = collectionDrafts[section.id];
    if (pendingSave.current || activeField || !draft) return;
    setCollectionSection(section.id);
    pendingSave.current = true;
    setSaving(true);
    setIsError(false);
    setMessage("Saving all item changes…");
    try {
      const result = await saveInlineCollectionChangesAction({ proposalId: proposal.id, sectionId: section.id, changes: draft.changes, expectedUpdatedAt: version.current });
      setMessage(result.message);
      if (result.status !== "saved" || !result.updatedAt || !result.content) { setIsError(true); return; }
      version.current = result.updatedAt;
      const content = result.content;
      setSections((current) => current.map((item) => item.id === section.id ? content : item));
      setCollectionDrafts((current) => {
        const remaining = { ...current };
        delete remaining[section.id];
        return remaining;
      });
      setFocusPath(undefined);
    } catch {
      setIsError(true);
      setMessage("These changes could not be saved. Your edits are still here; please try again.");
    } finally {
      pendingSave.current = false;
      setSaving(false);
    }
  }

  function renderEditableField(section: ProposalSectionContent, path: string, value: string, location = "page") {
    const spec = inlineFields(section).find((item) => item.path === path);
    if (!spec) return value;
    const fieldId = `${section.id}:${path}:${location}`;
    return <InlineField key={fieldId} spec={spec} currency={proposal.currency} errorMessage={isError ? message : ""} active={activeField === fieldId} disabled={saving || hasCollectionEdits || (activeField !== null && activeField !== fieldId)} onStart={() => { setActiveField(fieldId); setMessage(""); setIsError(false); }} onClose={() => setActiveField(null)} onSave={(next) => save(section, path, next)} />;
  }

  return <>
    <header className="ui-shell ui-light editor-menubar sticky top-0 z-50 flex flex-wrap items-center justify-between gap-4 border-b border-ui-text/15 bg-ui-panel px-5 py-4 text-ui-text">
      <div><p className="text-sm font-medium">{editing ? "Edit on the page" : "Private preview"}</p><p className="mt-1 text-xs text-ui-muted">{editing ? "Select text to edit. Save each change to your draft." : "Only visible to your workspace."}</p></div>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <div className="editor-mode-switch" role="group" aria-label="Proposal view">
          <button type="button" aria-pressed={editing} disabled={hasUnsavedEdits || saving} onClick={() => setEditing(true)}>Edit on page</button>
          <button type="button" aria-pressed={!editing} disabled={hasUnsavedEdits || saving} onClick={() => setEditing(false)}>Preview</button>
        </div>
        <Link href="/settings/brand" className={`text-link ${hasUnsavedEdits || saving ? "pointer-events-none opacity-50" : ""}`} aria-disabled={hasUnsavedEdits || saving} tabIndex={hasUnsavedEdits || saving ? -1 : undefined}>Brand settings</Link>
        <Link href={`/proposals/${proposal.id}/edit`} className={`button button-dark ${hasUnsavedEdits || saving ? "pointer-events-none opacity-50" : ""}`} aria-disabled={hasUnsavedEdits || saving} tabIndex={hasUnsavedEdits || saving ? -1 : undefined}>Sections &amp; publish</Link>
      </div>
    </header>
    <div className="ui-shell ui-light editor-statusbar border-b border-ui-text/10 bg-ui-bg px-5 py-3 text-xs leading-5 text-ui-muted">
      {hasCollectionEdits ? "Edit any items, then choose Save to save all changes in that section." : activeField ? "Save or cancel your current edit before editing another field or leaving this page." : "Changes update your draft. Publish again to update the client-facing proposal."}
      <p id="inline-save-status" role={isError ? "alert" : "status"} aria-live="polite" className={`mt-1 ${isError ? "text-ui-danger" : "text-ui-accent"}`}>{message}</p>
    </div>
    <StructuredProposalDocument
      snapshot={snapshot}
      revisionLabel="Private draft preview"
      renderSectionControls={editing ? (section) => <InlineCollectionControls
        section={collectionDrafts[section.id]?.content ?? section}
        message={collectionSection === section.id ? message : ""}
        disabled={saving || Boolean(activeField)}
        onChange={(operation) => changeCollection(section, operation)}
        dirty={Boolean(collectionDrafts[section.id])}
        saving={saving}
        focusPath={focusPath?.startsWith(`${section.id}:`) ? focusPath.slice(section.id.length + 1) : undefined}
        onTextChange={(path, value) => { setFocusPath(undefined); stage(section, { kind: "field", path, value }); }}
        onSave={() => saveCollection(section)}
      /> : undefined}
      renderField={editing ? (section, path, value) => renderEditableField(section, path, value) : undefined}
    />
  </>;
}
