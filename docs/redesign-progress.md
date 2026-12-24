# Phone / office workflow release

Approved requirements: [redesign-brief.md](redesign-brief.md).
Integration branch: `redesign/phone-office-workflow`, based on `0c28fcd`.
Do not deploy this branch or merge to main until integrated acceptance and cartoon approval.

## Baseline

- Clean local main at `46095db`; origin/main advanced to `0c28fcd` (24 commits).
- No outstanding PRs at inspection. Preserved local main and all remote branches.
- Current work includes offline worksheet, guided demo, prompt-based PWA updates,
  attachment controls, manual verification checkboxes and receipt drag-out revert.
- 276 tests / 29 files pass; lint, typecheck and production build pass.
- Existing offline worksheet browser regression passes outside macOS sandbox;
  sandbox itself blocks Chromium startup (environment constraint, not test failure).
- Worksheet browser regression already runs in CI. Keep it required.
- Existing Browserslist age warning and jsdom navigation warnings are non-failing.

## Stages

- [x] 0: inspect baseline, history, instructions and browser regression.
- [x] 1: simplified List / Totals / Export, optional M&IE, naming, compatibility tests.
- [x] 2: help architecture, fictional real screenshots, three representative SVG cartoons.
- [x] Required checkpoint: user approved actual Entry / List / Export cartoons in chat.
- [x] 3: screen help, central index, preserve unfinished work and attachment tests.
- [x] 4: self-contained worksheet help, saved-copy / offline browser tests.
- [x] 5: public overview, optional production worksheet example, documentation audit.
- [ ] 6: integrated regression, PR / CI, coordinated release, live URL verification.

## Decisions

- Remove only phone controls; keep `entered`, DTS totals, schema, storage and PWA identity.
- Phone edits omit `entered` from the patch, preserving legacy values.
- Reuse existing total functions; show USD only without aggregating foreign receipts.
- Export labels distinguish referenced attachment files from expenses with attachments;
  missing files must be reported after ZIP creation rather than claimed as included.
- Help opens over the mounted screen; opening help must not change tabs or unmount drafts.
- Inspected Forkcast `src/guide.webp` read-only: sparse black line figures, messy hair and
  round glasses distinguish recurring characters. Use original maintainable SVG drafts.
- No direct worksheet-to-DTS drag controls; upload actual files from extracted receipts.

## Validation and remaining work

Append stage verification and concrete blockers here as work proceeds.

Stage 1: 270 existing/adapted tests pass, plus new historical compatibility integration test. Lint, typecheck and production build pass. Removed phone-only reconciliation assertions are replaced by recorded-summary checks; financial reconciliation tests remain in lib and worksheet coverage.

Artwork approval: user selected “Approve this style and density for the remaining cartoons”. Original SVG figures, short dialogue, accessible captions and real screenshots approved. Proceed with remaining topic illustrations.

Integrated local acceptance passed with 278 tests in 31 files, lint, TypeScript,
production build and both Chromium regressions. The missing-file test now waits
for its download before the next test captures a ZIP. Refreshed fictional
screenshots and checked SVG text bounds. See acceptance.md for device checks.
Remaining release evidence belongs in the release PR and Pages workflow.
