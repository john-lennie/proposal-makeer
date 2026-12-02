import type { ProposalContentSnapshot, ProposalSectionContent } from "@/db/types";
import { demoProposal } from "@/lib/proposal";
import { DEFAULT_BRAND } from "@/lib/brand";

/** Fictional, read-only marketing example, independent of published client records. */
export const exampleProposal: ProposalContentSnapshot = {
  schemaVersion: 1,
  proposalId: "example",
  title: demoProposal.title,
  client: { name: demoProposal.client },
  provider: { displayName: demoProposal.company },
  currency: demoProposal.currency,
  theme: { accentColor: DEFAULT_BRAND.accentColor, headingStyle: "modern" },
  sections: demoProposal.sections.map((section): ProposalSectionContent => {
    const base = { id: section.id, title: section.title, eyebrow: section.eyebrow };
    switch (section.id) {
      case "cover": return { ...base, type: "cover", subtitle: section.body, preparedFor: demoProposal.client, preparedBy: demoProposal.company, location: demoProposal.clientLocation, dateLabel: "Example proposal" };
      case "overview": return { ...base, type: "text", body: { version: 1, blocks: [{ type: "paragraph", text: section.body }] } };
      case "objectives": return { ...base, type: "objectives", introduction: section.body, items: demoProposal.objectives.map((text, index) => ({ id: `objective-${index}`, text })) };
      case "scope": return { ...base, type: "scope", introduction: section.body, items: demoProposal.scope.map((item, index) => ({ id: `scope-${index}`, title: item.title, description: item.description, includes: item.includes })) };
      case "deliverables": return { ...base, type: "deliverables", introduction: section.body, items: demoProposal.deliverables.map((title, index) => ({ id: `deliverable-${index}`, title })) };
      case "timeline": return { ...base, type: "timeline", introduction: section.body, phases: demoProposal.timeline.map((phase, index) => ({ id: `phase-${index}`, label: phase.date, title: phase.title, description: phase.description })) };
      case "pricing": return { ...base, type: "pricing", introduction: section.body, items: demoProposal.pricing.map((item, index) => ({ id: `price-${index}`, label: item.label, description: item.detail, amountMinor: Math.round(item.amount * 100) })) };
      case "terms": return { ...base, type: "terms", items: demoProposal.terms.map((text, index) => ({ id: `term-${index}`, text })) };
      case "acceptance": return { ...base, type: "acceptance", body: section.body, acceptLabel: demoProposal.acceptLabel, declineLabel: demoProposal.declineLabel };
    }
  }),
};
