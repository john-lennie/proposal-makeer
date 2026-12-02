"use client";
import { useActionState, useState } from "react";
import { saveProposalPasswordAction } from "@/app/proposals/[proposalId]/edit/actions";
import { initialEditorActionState } from "@/lib/action-state";

export function ProposalPasswordSettings({ proposalId, updatedAt, passwordProtected }: { proposalId: string; updatedAt: string; passwordProtected: boolean }) {
  const [enabled, setEnabled] = useState(passwordProtected);
  const [state, action, pending] = useActionState(saveProposalPasswordAction, initialEditorActionState);
  return <form action={action} className="editor-panel mt-6">
    <h2 className="text-lg text-black">Client link protection</h2>
    <p className="mt-2 text-sm leading-6 text-black">Require a shared password before clients can view this proposal. Protection applies immediately, including to an existing client link.</p>
    <input type="hidden" name="proposalId" value={proposalId} /><input type="hidden" name="expectedUpdatedAt" value={updatedAt} />
    <label className="mt-5 flex items-center gap-3 text-sm text-black"><input type="checkbox" name="enabled" value="yes" checked={enabled} disabled={pending} onChange={(event) => setEnabled(event.target.checked)} />Password protect this proposal</label>
    {enabled && <label className="mt-5 block"><span className="field-label">{passwordProtected ? "New password (optional)" : "Client password"}</span><input type="password" name="password" autoComplete="new-password" minLength={12} maxLength={128} required={!passwordProtected} disabled={pending} placeholder={passwordProtected ? "Leave empty to keep the current password" : "At least 12 characters"} /><span className="mt-2 block text-xs text-black">Share this password separately from the link. Changing it locks previously unlocked devices.</span></label>}
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4"><p role={state.status === "error" || state.status === "conflict" ? "alert" : "status"} className="text-xs text-black">{state.message}</p><button type="submit" disabled={pending} className="button button-dark ml-auto disabled:opacity-50">{pending ? "Saving…" : "Save protection"}</button></div>
  </form>;
}
