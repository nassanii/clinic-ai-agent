# 04 — UI Design

High-fidelity design (colors, typography, components), built on top of the wireframes.

| File | What it is |
|------|-----------|
| `design-language-revB.pdf` | **Yasmin** design language, rev B (CLN-UIS-001, Arabic, 11 A4 landscape pages): signatures, colors, type, layout and icons, components, WhatsApp on the phone |
| `UI design.pdf` | All screens in one file (CLN-UIS-002, 29 pages): cover, then part 1 S-01 – S-05 daily work (conversations, bookings, overview), part 2 S-06 – S-13 settings and the assistant playground, part 3 S-14 – S-25 sign-up, states, platform admin, WhatsApp and the urgent take-over on the phone |
| `source/yasmin.css` | The Yasmin tokens and components, shared by every design file (and the starting point for the frontend) |
| `source/design-language.html` | Source of the design language PDF |
| `source/ui-design-cover.html`, `ui-design-part1.html` – `part3.html` | Sources of `UI design.pdf` (cover + 3 parts, joined by `build.sh`) |
| `source/sheets.css`, `source/icons.js` | Shared sheet frame (page sizes, notes, markers) and the icon sprite |
| `source/build.sh` | Renders the PDFs with headless Chrome and joins the screen parts with `pdfunite` (poppler). Fonts load from Google Fonts, so it needs internet. |
| `archive/` | Rev A (**Daftar**), rejected. Kept for reference only. |

The idea: Damascene jasmine. The staff use the system all day, so it is built for comfort: a very light green
background instead of bright white, dark green text instead of black, leaf green for actions, and big, clear buttons.
A small jasmine flower marks everything the assistant wrote or did.

| | |
|---|---|
| Font | Readex Pro only (300–600), Latin digits, tabular numbers in tables and times |
| Primary | Leaf 600 `#24654B` (white on it 6.9:1) |
| Status | Coral = urgent, Amber = waiting, Leaf = done / assistant, Slate = info and the "now" line |
| Devices | Dashboard on a laptop (designed at 1280 × 800). Phone is only WhatsApp: the patient chat and the on-duty alert. |
| Mode | Light only in v1 |

## Status

- Design language rev B: **approved** (2026-12-06).
- Screens, all 25 in `UI design.pdf`: **approved** (2026-12-06).
- All wireframes W-01 – W-18 now have a high-fidelity screen.
