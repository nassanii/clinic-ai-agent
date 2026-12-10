# dashboard

The clinic dashboard: React + TypeScript + Vite, a single-page app (SDD ADR-07).
Arabic and right-to-left first (NFR-USE-01), styled with the Yasmin design tokens.

## Run

```bash
npm install
npm run dev        # http://localhost:5173, reads VITE_API_URL from the repo-root .env
npm run check      # oxlint + prettier + tsc, the same check pre-commit and CI run
npm run build      # static files in dist/
```

## Rules

- **Tokens only.** Colors, spacing, radius, shadows and font sizes come from `src/styles/tokens.css`. No raw hex or px values in a screen.
- **RTL with logical CSS.** `margin-inline-start`, `padding-inline`, `inset-inline-end`. Never `left` / `right`.
- **No hard-coded text.** Every visible string is a key in `src/i18n/ar.json`, used with `t('key')`.
- **Numbers stay LTR.** Wrap phone numbers, versions and times in `className="num"`.

## Layout

```
src/
  api/        calls to the backend
  i18n/       i18next setup and message files (ar.json; en.json comes in #98)
  pages/      one folder or file per route
  styles/     tokens.css (Yasmin rev B)
```
