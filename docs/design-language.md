# Interface design language

## Research and reference

The November 2026 redesign takes its direction from Cargo's editing interface,
using public documentation and publicly available editor screenshots. This is an
interpretation, not a pixel-perfect reconstruction of an authenticated dashboard.
Cargo versions vary; the full editor screenshot below shows Cargo 3 in 2024.

Sources:

- [Workspace and site organization](https://cargo.site/docs#managing-your-sites):
  visual site previews, a persistent organizational pane, and account controls.
- [Editing and publishing](https://cargo.site/docs#editing-publishing): work on a
  draft independently of the live site; preview and publishing are distinct modes.
- [Text styles](https://cargo.site/docs/text-styles): typography as an explicit,
  reusable set of settings rather than styling each piece of content separately.
- [Cargo 3 editor screenshot](https://cargotutorials.com/add-navbar-menu-for-cargo-site-easy/):
  charcoal toolbars and floating inspector, compact labels, restrained borders,
  yellow active states, and a light canvas. The screenshot was inspected directly.
- [Cargo admin basics](https://faqwindow.cargo.site/Admin-Basics): site management
  and desktop/mobile previews; this older guide is supporting context, not the
  specification for the current product.

## Translation into Forthway

The application is a tool around the proposal. Application chrome uses neutral
charcoal, compact controls, and utility typography. The client document remains
an independent canvas using the studio's saved brand. Authentication, empty and
error states, settings, dashboard, editors, and contextual controls use the same
interface tokens. Public proposal content keeps its studio typography and color.

The workspace presents proposals as a visual collection with a small navigation
pane. Thumbnails are typographic representations, not actual page screenshots.
The section editor is an inspector with a persistent section list. In-page editing
uses a floating utility palette and preserves the document's text styles.

## Tokens

Defined in `src/app/globals.css` under the `ui-` namespace:

| Token | Value | Purpose |
| --- | --- | --- |
| `ui-bg` | `#242424` | Workspace background |
| `ui-panel` | `#2c2c2c` | Inspector and navigation surfaces |
| `ui-control` | `#363636` | Recessed controls and selected rows |
| `ui-text` | `#ededed` | Primary interface text |
| `ui-muted` | `#aaaaaa` | Secondary interface text |
| `ui-accent` | `#4169e1` | Primary action and active tools |
| `ui-selection-text` | `#ffffff` | Text on royal blue controls |
| `ui-danger` | `#ff9696` | Validation and error messages |

These values are selected for this implementation, not claimed Cargo tokens.
Use Arial/Helvetica for application text, 11–13 px for utility labels and controls,
26–38 px for page titles, 4 px control corners, and 8 px panel corners. Controls
are at least 40 px tall on small screens. Dividers replace decorative card shadows.
Color is paired with text or selected-state semantics; keyboard focus uses a
visible royal blue outline. Mobile navigation wraps into a horizontal workspace bar.

## Boundaries

Do not apply `ui-shell` to a client proposal document. Wrap only the app chrome
around it. Shared buttons and fields receive their dark appearance inside
`ui-shell`; public response forms keep their document colors and saved accent.
Preserve in-place editing typography, workspace authorization, and publication
behavior when extending this visual system. Do not add inert controls to imitate
features that are not implemented.
