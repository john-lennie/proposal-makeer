import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import Home from "@/app/page";
import ExampleProposalPage from "@/app/example/page";
import { exampleProposal } from "@/lib/example-proposal";
import { parseProposalContentSnapshot } from "@/lib/published-proposal";

describe("public marketing example", () => {
  test("the landing page links to the dedicated example route", () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('href="/example"');
    expect(html).not.toContain('href="/p/demo-proposal"');
  });
  test("the example is a valid, non-expiring proposal without live response controls", () => {
    expect(parseProposalContentSnapshot(exampleProposal)).not.toBeNull();
    expect(exampleProposal.expiresAt).toBeUndefined();
    const html = renderToStaticMarkup(<ExampleProposalPage />);
    expect(html).toContain("Outline Studio");
    expect(html).toContain("Morrow &amp; Moss");
    expect(html).toContain("Visual identity");
    expect(html).toContain("Logo suite");
    expect(html).not.toContain("North &amp; Finch");
    expect(html).not.toContain("relocation");
    expect(html).toContain('aria-label="Outline Studio proposal top"');
    expect(html).toContain('id="scope"');
    expect(html).toContain('id="pricing"');
    expect(html).toContain("Example only — responses are disabled.");
    expect(html).toContain('href="/proposals/new"');
    expect(html).not.toMatch(/<form\b/);
    expect(html).not.toContain('name="responseToken"');
  });
});
