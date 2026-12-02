"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { ArrowLeft, Eye, Mark, More, Plus } from "@/components/icons";
import type {
  DemoProposal,
  ProposalSection,
  ProposalSectionId,
} from "@/lib/proposal";

interface ProposalEditorProps {
  proposal: DemoProposal;
}

export function ProposalEditor({ proposal }: ProposalEditorProps) {
  const [selectedId, setSelectedId] = useState<ProposalSectionId>("cover");
  const selected = useMemo(
    () => proposal.sections.find((section) => section.id === selectedId)!,
    [proposal.sections, selectedId],
  );

  return (
    <div className="ui-shell ui-light proposal-workbench flex min-h-screen flex-col bg-ui-bg text-ui-text">
      <header className="editor-menubar flex min-h-[56px] flex-wrap items-center justify-between gap-4 border-b border-ui-text/10 bg-ui-panel px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            href="/dashboard"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-ui-text/15 transition hover:bg-ui-text/5"
            aria-label="Back to dashboard"
          >
            <ArrowLeft />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{proposal.title}</p>
            <p className="mt-0.5 flex items-center gap-2 text-xs text-ui-muted">
              <span className="size-1.5 rounded-full bg-ui-accent" />
              Draft saved
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link target="_blank" rel="noopener noreferrer"
            href="/proposals/demo/preview"
            className="button button-light h-10 px-4"
          >
            <Eye />
            <span className="hidden sm:inline">Preview</span>
          </Link>
          <button type="button" className="button button-dark h-10 px-4">
            Publish
          </button>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full text-ui-muted hover:bg-ui-text/5"
            aria-label="More proposal actions"
          >
            <More />
          </button>
        </div>
      </header>

      <div className="grid min-w-0 flex-1 grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="editor-sidebar min-w-0 border-b border-ui-text/10 bg-ui-panel lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between px-5 py-5">
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-ui-muted">
              Sections
            </p>
            <button
              type="button"
              className="grid size-8 place-items-center rounded-full border border-ui-text/15 hover:bg-ui-text/5"
              aria-label="Add proposal section"
            >
              <Plus />
            </button>
          </div>
          <nav
            aria-label="Proposal sections"
            className="editor-section-scroll flex gap-2 overflow-x-auto px-3 pb-4 lg:block lg:overflow-visible lg:px-0 lg:pb-0"
          >
            {proposal.sections.map((section, index) => {
              const isSelected = selectedId === section.id;
              return (
                <button
                  type="button"
                  key={section.id}
                  onClick={() => setSelectedId(section.id)}
                  aria-current={isSelected ? "true" : undefined}
                  className={`group flex min-w-max items-center gap-3 rounded-md px-3 py-3 text-left text-sm transition lg:w-full lg:rounded-none lg:px-5 ${
                    isSelected
                      ? "bg-ui-selected text-ui-selection-text"
                      : "text-ui-muted hover:bg-ui-text/5 hover:text-ui-text"
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] ${
                      isSelected ? "text-ui-accent" : "text-ui-text/30"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1">{section.label}</span>
                  {isSelected && (
                    <span
                      className="hidden size-1.5 rounded-full bg-ui-accent lg:block"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>
          <div className="mx-5 my-6 hidden border-t border-ui-text/10 pt-5 lg:block">
            <div className="flex gap-3">
              <Mark className="size-5 text-ui-accent" />
              <p className="text-xs leading-5 text-ui-muted">
                Structured sections keep your proposal polished on every screen.
              </p>
            </div>
          </div>
        </aside>

        <main className="editor-inspector min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
          <div className="mx-auto max-w-3xl">
            <div className="mb-8">
              <p className="eyebrow text-ui-accent">Editing section</p>
              <h1 className="mt-2 font-display text-4xl tracking-[-0.035em]">
                {selected.label}
              </h1>
            </div>
            <SectionForm key={selected.id} section={selected} proposal={proposal} />
          </div>
        </main>
      </div>
    </div>
  );
}

function SectionForm({
  section,
  proposal,
}: {
  section: ProposalSection;
  proposal: DemoProposal;
}) {
  if (section.id === "cover") {
    return (
      <div className="editor-panel">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Proposal title" className="sm:col-span-2">
            <input placeholder="Brand identity and launch" defaultValue={proposal.title} />
          </Field>
          <Field label="Prepared for">
            <input placeholder="Alder House" defaultValue={proposal.client} />
          </Field>
          <Field label="Location">
            <input placeholder="Toronto, Canada" defaultValue={proposal.clientLocation} />
          </Field>
          <Field label="Eyebrow" className="sm:col-span-2">
            <input placeholder="A new chapter" defaultValue={section.eyebrow} />
          </Field>
          <Field label="Cover heading" hint="Keep this concise and memorable." className="sm:col-span-2">
            <textarea rows={3} placeholder="Give this section a clear heading" defaultValue={section.title} />
          </Field>
          <Field label="Introduction" className="sm:col-span-2">
            <textarea rows={4} placeholder="Introduce your approach to this project…" defaultValue={section.body} />
          </Field>
        </div>
      </div>
    );
  }

  if (section.id === "pricing") {
    return (
      <div className="editor-panel">
        <div className="grid gap-6">
          <Field label="Section heading">
            <input placeholder="Give this section a clear heading" defaultValue={section.title} />
          </Field>
          <div>
            <div className="mb-3 flex items-center justify-between">
              <label className="field-label">Pricing items</label>
              <button type="button" className="text-link text-sm">
                <Plus /> Add item
              </button>
            </div>
            <div className="divide-y divide-ui-text/10 rounded-lg border border-ui-text/12 bg-ui-control">
              {proposal.pricing.map((item) => (
                <div
                  key={item.label}
                  className="grid gap-3 p-4 sm:grid-cols-[1fr_160px]"
                >
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="mt-1 text-xs text-ui-muted">{item.detail}</p>
                  </div>
                  <input
                    aria-label={`${item.label} amount`}
                    placeholder="0.00"
                    defaultValue={item.amount.toLocaleString("en-CA")}
                    className="text-right font-mono text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="editor-panel">
      <div className="grid gap-6">
        <Field label="Eyebrow">
          <input placeholder="A new chapter" defaultValue={section.eyebrow} />
        </Field>
        <Field label="Section heading">
          <textarea rows={2} placeholder="Give this section a clear heading" defaultValue={section.title} />
        </Field>
        <Field label="Introduction">
          <textarea rows={5} placeholder="Introduce your approach to this project…" defaultValue={section.body} />
        </Field>
        <div className="rounded-lg border border-dashed border-ui-text/20 bg-ui-control px-5 py-8 text-center">
          <p className="text-sm font-medium">{section.label} content</p>
          <p className="mt-1 text-xs text-ui-muted">
            Structured fields for this section will appear here.
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  className = "",
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="field-label">{label}</span>
      {hint && <span className="mb-2 block text-xs text-ui-muted">{hint}</span>}
      {children}
    </label>
  );
}
