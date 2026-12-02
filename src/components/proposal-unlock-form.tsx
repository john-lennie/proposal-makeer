"use client";
import { useActionState } from "react";
import { unlockProposalAction, type ProposalUnlockState } from "@/app/p/[slug]/actions";

const initial: ProposalUnlockState = { status: "idle", message: "" };
export function ProposalUnlockForm({ slug, responseToken }: { slug: string; responseToken?: string }) {
  const [state, action, pending] = useActionState(unlockProposalAction, initial);
  return <main className="ui-shell ui-light grid min-h-screen place-items-center px-6 py-16">
    <div className="w-full max-w-sm">
      <p className="ui-kicker">Private proposal</p><h1 className="ui-page-title">Enter the password</h1>
      <p className="mt-4 text-sm leading-6 text-black">Use the password shared by the proposal author to view this proposal.</p>
      <form action={action} className="mt-8 grid gap-4">
        <input type="hidden" name="slug" value={slug} /><input type="hidden" name="responseToken" value={responseToken ?? ""} />
        <label><span className="field-label">Proposal password</span><input name="password" type="password" autoComplete="current-password" required maxLength={128} aria-describedby="unlock-status" /></label>
        <button type="submit" disabled={pending} className="button button-dark justify-self-start disabled:opacity-50">{pending ? "Unlocking…" : "View proposal"}</button>
        <p id="unlock-status" role={state.status === "error" ? "alert" : "status"} className="text-sm text-black">{state.message}</p>
      </form>
    </div>
  </main>;
}
