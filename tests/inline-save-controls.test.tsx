import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { InlineCollectionControls } from "@/components/inline-collection-controls";
import { createDefaultProposalSections } from "@/lib/draft-proposal";
import { updateInlineCollection } from "@/lib/inline-collections";

const sections = createDefaultProposalSections("Project", "Client").filter((section) => !["cover", "text", "acceptance"].includes(section.type));
function render(section = sections[0], dirty = true, saving = false, message = "") {
  return renderToStaticMarkup(<InlineCollectionControls section={section} disabled={saving} saving={saving} dirty={dirty} message={message} onChange={vi.fn()} onTextChange={vi.fn()} onSave={vi.fn()} />);
}

describe("accordion batch editing", () => {
  test.each(sections)("$type entries stay editable together with a single footer Save", (section) => {
    const collectionPath = section.type === "timeline" ? "phases" : "items";
    const added = updateInlineCollection(section, { path: collectionPath, action: "add" });
    if (!added.success) throw new Error(added.message);
    const html = render(added.data);
    expect((html.match(/aria-label="Edit /g) ?? []).length).toBeGreaterThanOrEqual(2);
    expect(html).not.toMatch(/<(input|textarea)[^>]*\sdisabled(?:=|\s|>)/);
    expect(html.match(/>Save<\/button>/g)).toHaveLength(1);
    expect(html).not.toContain("inline-field-toolbar");
    expect(html).not.toContain("Cancel</button>");
    expect(html).toContain('flex items-center justify-between gap-3');
  });
  test("clean accordions do not show Save", () => {
    expect(render(sections[0], false)).not.toContain(">Save</button>");
  });
  test("saving locks every input and shows Saving", () => {
    const html = render(sections[0], true, true);
    expect(html).toMatch(/<fieldset[^>]*\sdisabled=/);
    expect(html).toContain("Saving…</button>");
  });
  test("failed saves keep editable text and Save available", () => {
    const html = render(sections[0], true, false, "This proposal changed in another session.");
    expect(html).toContain("This proposal changed in another session.");
    expect(html).toContain(">Save</button>");
    expect(html).not.toMatch(/<fieldset[^>]*\sdisabled=/);
  });
});
