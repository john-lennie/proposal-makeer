import Link from "next/link";

import { ArrowLeft, Mark } from "@/components/icons";

export default function ProposalNotFound() {
  return (
    <main className="ui-shell grid min-h-screen place-items-center px-6">
      <div className="max-w-lg text-center">
        <Mark className="mx-auto size-8 text-ui-accent" />
        <p className="eyebrow mt-8 text-ui-accent">Proposal unavailable</p>
        <h1 className="mt-5 font-display text-5xl leading-none tracking-[-0.04em] sm:text-6xl">
          This proposal can’t be viewed.
        </h1>
        <p className="mt-6 leading-7 text-ui-muted">
          It may have expired, been withdrawn, or the address may be incorrect.
          Please contact the proposal sender for help.
        </p>
        <Link href="/" className="button button-dark mt-9">
          <ArrowLeft />
          Return home
        </Link>
      </div>
    </main>
  );
}
