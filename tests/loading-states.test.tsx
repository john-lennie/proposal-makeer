import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";

vi.mock("@/app/auth/actions", () => ({ signOutAction: vi.fn() }));

import DashboardLoading from "@/app/dashboard/loading";
import EditorLoading from "@/app/proposals/[proposalId]/edit/loading";
import PreviewLoading from "@/app/proposals/[proposalId]/preview/loading";
import BrandLoading from "@/app/settings/brand/loading";

const states = [
  { name: "dashboard", component: DashboardLoading, label: "Loading proposals" },
  { name: "editor", component: EditorLoading, label: "Loading proposal editor" },
  { name: "preview", component: PreviewLoading, label: "Loading proposal preview" },
  { name: "brand", component: BrandLoading, label: "Loading brand settings" },
];

describe("loading presentation", () => {
  test.each(states)("$name uses the light shell and accessible, static neutral placeholders", ({ component: Component, label }) => {
    const html = renderToStaticMarkup(<Component />);
    expect(html).toContain("ui-shell ui-light");
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain(`aria-label="${label}"`);
    expect(html).toContain("rounded-full bg-[#f3f3f3]");
    expect(html).not.toMatch(/animate-|gradient|bg-ui-(bg|panel|text)/);
    expect(html).not.toMatch(/<(input|textarea|select)\b/);
  });
  test("the editor retains its toolbar, responsive sidebar and form layout", () => {
    const html = renderToStaticMarkup(<EditorLoading />);
    expect(html).toContain("editor-menubar");
    expect(html).toContain("editor-sidebar");
    expect(html).toContain("editor-inspector");
    expect(html).toContain("lg:grid-cols-[240px_minmax(0,1fr)]");
    expect(html).toContain("Proposal title");
    expect(html).toContain("Client name");
    expect(html).toContain('aria-label="Back to dashboard"');
  });
  test("dashboard and brand loaders retain their workspace navigation", () => {
    for (const Component of [DashboardLoading, BrandLoading]) {
      const html = renderToStaticMarkup(<Component />);
      expect(html).toContain('aria-label="Application navigation"');
      expect(html).toContain("Forthway");
      expect(html).toContain("workspace-menubar");
      expect(html).toContain("workspace-sidebar");
    }
  });
});
