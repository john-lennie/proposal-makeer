import type { ProposalContentSnapshot } from "@/db/types";
import { DEFAULT_BRAND } from "@/lib/brand";

/** Fictional, read-only marketing example, independent of published client records. */
export const exampleProposal: ProposalContentSnapshot = {
  schemaVersion: 1,
  proposalId: "example",
  title: "A new visual identity for Morrow & Moss",
  client: { name: "Morrow & Moss" },
  provider: { displayName: "Outline Studio" },
  currency: "CAD",
  theme: { accentColor: DEFAULT_BRAND.accentColor, headingStyle: "modern" },
  sections: [
    {
      id: "cover", type: "cover", eyebrow: "Visual identity proposal",
      title: "Everyday essentials. An identity worth remembering.",
      subtitle: "A distinctive visual identity for Morrow & Moss, a fictional refillable home-care brand making lighter living feel effortless.",
      preparedFor: "Morrow & Moss", preparedBy: "Outline Studio", location: "Toronto, Canada", dateLabel: "Example proposal",
    },
    {
      id: "overview", type: "text", eyebrow: "Project overview", title: "Make the thoughtful choice the obvious one.",
      body: { version: 1, blocks: [
        { type: "paragraph", text: "Morrow & Moss is preparing to launch a range of refillable soaps, surface cleaners, and everyday home essentials. The products are carefully considered; the brand should feel just as intentional." },
        { type: "paragraph", text: "Our opportunity is to create a visual identity that feels warm, confident, and easy to recognize. We want to communicate the care behind the products without relying on the familiar green leaves and rustic cues of the category." },
        { type: "paragraph", text: "Outline Studio will bring the brand into focus through a clear creative direction, a flexible identity system, and a practical toolkit your team can use from the first day of launch." },
      ] },
    },
    {
      id: "objectives", type: "objectives", eyebrow: "Objectives", title: "Build recognition. Earn a place in the everyday.",
      introduction: "The identity will balance a distinctive point of view with the clarity a new consumer brand needs.",
      items: [
        { id: "objective-1", text: "Create a recognizable brand that stands apart from conventional eco-cleaning products." },
        { id: "objective-2", text: "Communicate quality, simplicity, and the refillable proposition at a glance." },
        { id: "objective-3", text: "Build a coherent system that works across packaging, digital touchpoints, and future product launches." },
      ],
    },
    {
      id: "scope", type: "scope", eyebrow: "Scope of work", title: "From first conversation to a complete visual language.",
      introduction: "Three connected workstreams will take us from the brand’s foundations to an identity ready for launch.",
      items: [
        { id: "scope-1", title: "Discovery & direction", description: "Get clear on the audience, category, and character of the brand before designing.", includes: ["A collaborative kickoff workshop", "Audience and competitor review", "Two visual territories with a recommended direction"] },
        { id: "scope-2", title: "Visual identity", description: "Develop one selected territory into a distinctive and adaptable identity system.", includes: ["Primary wordmark and supporting brand marks", "Color palette and typography system", "Graphic language and art direction", "Two consolidated rounds of refinement"] },
        { id: "scope-3", title: "Launch toolkit", description: "Show the identity in context and give the team the tools to use it consistently.", includes: ["Packaging concepts for a bottle and refill pouch", "Six editable social templates", "A practical brand guidelines document", "Organized production-ready identity files"] },
      ],
    },
    {
      id: "deliverables", type: "deliverables", eyebrow: "Deliverables", title: "Everything you need to start showing up.",
      introduction: "A considered set of assets, with clear guidance on how they work together.",
      items: [
        { id: "deliverable-1", title: "Logo suite", description: "Primary, secondary, and compact marks supplied in SVG, PDF, and PNG formats, plus editable vector source files." },
        { id: "deliverable-2", title: "Color & typography", description: "A defined palette with print and digital values, type pairings, and guidance on hierarchy and use." },
        { id: "deliverable-3", title: "Graphic language", description: "Supporting shapes, patterns, layout principles, and image direction that make the brand recognizable beyond its logo." },
        { id: "deliverable-4", title: "Packaging concepts", description: "Two concept applications showing the identity on a product bottle and refill pouch. Final dielines and print production are excluded." },
        { id: "deliverable-5", title: "Social starter kit", description: "Six editable templates covering product introductions, brand stories, and refill education." },
        { id: "deliverable-6", title: "Brand guidelines", description: "An approximately 20-page PDF covering the identity system, examples, and essential usage rules." },
      ],
    },
    {
      id: "timeline", type: "timeline", eyebrow: "Timeline", title: "A focused six-week collaboration.",
      introduction: "The schedule begins after the deposit, completed brief, and kickoff. Each phase includes a clear review point.",
      phases: [
        { id: "phase-1", label: "Weeks 1–2", title: "Listen & define", description: "Kickoff, research, and visual territories. We finish this phase with one approved creative direction." },
        { id: "phase-2", label: "Weeks 3–4", title: "Design & refine", description: "Develop the logo suite and visual system, then work through two consolidated rounds of feedback." },
        { id: "phase-3", label: "Weeks 5–6", title: "Apply & hand over", description: "Create the launch applications, document the system, and deliver the final files with a walkthrough for your team." },
      ],
    },
    {
      id: "pricing", type: "pricing", eyebrow: "Investment", title: "A clear investment in the brand’s next chapter.",
      introduction: "A fixed project fee for the scope described above, including project management and the agreed review rounds.",
      items: [
        { id: "price-1", label: "Discovery & creative direction", description: "Workshop, category review, and two visual territories.", amountMinor: 350000 },
        { id: "price-2", label: "Visual identity system", description: "Logo suite, color, typography, graphic language, and two refinement rounds.", amountMinor: 800000 },
        { id: "price-3", label: "Launch toolkit & guidelines", description: "Packaging concepts, social templates, brand guidelines, and handover.", amountMinor: 350000 },
      ],
      taxLabel: "Applicable taxes are additional. Font licenses, photography, and printing are not included.",
    },
    {
      id: "terms", type: "terms", eyebrow: "Working together", title: "A few practical details.",
      items: [
        { id: "term-1", text: "A 50% deposit confirms the project and reserves the studio’s time. The remaining 50% is due before final files are released." },
        { id: "term-2", text: "The project includes two consolidated rounds of refinement on the selected identity direction. Additional directions or review rounds will be quoted separately." },
        { id: "term-3", text: "Please nominate one decision-maker and provide consolidated feedback within three business days of each review. Delayed feedback may move the delivery date." },
        { id: "term-4", text: "Final approved identity assets transfer to Morrow & Moss after full payment. Unused concepts remain with Outline Studio; third-party assets retain their own license terms." },
        { id: "term-5", text: "Naming, website design, copywriting, photography, and final packaging production are outside this scope and can be discussed as separate projects." },
      ],
    },
    {
      id: "acceptance", type: "acceptance", eyebrow: "Next steps", title: "Let’s give Morrow & Moss its own point of view.",
      body: "Once the proposal is approved, we’ll send the deposit invoice, share the discovery brief, and book a kickoff workshop. From there, we can start shaping the brand together.",
      acceptLabel: "Approve the proposal", declineLabel: "Decline proposal",
    },
  ],
};
