import Link from "next/link";
import { Mark, Plus } from "@/components/icons";

const steps = [
  { number: "01", title: "Set your identity", body: "Your name, logo, color, and type. A starting point that feels like your studio." },
  { number: "02", title: "Work on the page", body: "Shape your story, scope, and pricing directly in the proposal. Keep the work in view." },
  { number: "03", title: "Publish a decision", body: "Share a standalone page. Keep a clear record of the revision your client accepts." },
];

export default function Home() {
  return <main className="ui-shell ui-light landing-page">
    <header className="workspace-menubar"><Link href="/" className="workspace-wordmark"><Mark className="size-5" />Forthway</Link><nav aria-label="Primary navigation" className="flex items-center gap-6 text-sm"><a href="#how-it-works" className="text-link hidden sm:inline-flex">How it works</a><Link href="/sign-in" className="text-link">Sign in</Link><Link href="/dashboard" className="button button-dark">Open workspace</Link></nav></header>
    <section className="landing-hero">
      <div className="landing-intro"><p className="ui-kicker">A proposal tool for independent studios.</p><h1>Good work.<br />Clear proposals.</h1><p className="landing-description">A workspace for turning your next project into a proposal that looks like you. Edit it, publish it, and give your client a clear way forward.</p><div className="flex flex-wrap items-center gap-6"><Link href="/proposals/new" className="button button-dark"><Plus />Make a proposal</Link><Link href="/p/demo-proposal" className="text-link text-sm">View an example</Link></div></div>
      <div className="landing-editor" aria-label="Example proposal workspace">
        <div className="landing-editor-bar"><span className="workspace-indicator" /><span>Identity & launch / Draft</span><span className="ml-auto text-ui-accent">Aa</span><span>↗</span></div>
        <div className="landing-editor-body"><div className="landing-example-canvas"><span className="text-[10px] uppercase tracking-widest">Independent Studio</span><p>A new<br />point of view.</p><div className="flex justify-between border-t border-black/20 pt-3 text-[9px]"><span>Prepared for<br />Alder House</span><span>Brand identity<br />& launch</span></div></div><div className="landing-inspector"><span className="text-ui-accent">Proposal</span><span>01　Cover</span><span>02　Overview</span><span>03　Scope</span><span>04　Investment</span><span className="mt-auto border-t border-black/10 pt-3 text-black">Draft preview</span></div></div>
      </div>
    </section>
    <section id="how-it-works" className="landing-steps"><div className="landing-section-label">From first idea to shared agreement.</div><div className="grid gap-10 md:grid-cols-3">{steps.map((step) => <div key={step.number}><span className="text-xs text-ui-accent">{step.number} /</span><h2 className="mb-3 mt-6 text-xl font-normal tracking-tight">{step.title}</h2><p className="max-w-sm text-base leading-7 text-black">{step.body}</p></div>)}</div></section>
    <footer className="landing-footer"><span>Forthway — A space for your next proposal.</span><Link href="/dashboard" className="text-link">Enter workspace</Link></footer>
  </main>;
}
