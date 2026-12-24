# DTS Expense App — Workflow, Interface and Documentation Redesign

## 1. Assignment

Implement the approved redesign of the DTS Expense App. The product design discussions have already taken place in ChatGPT, and the decisions below are approved. Do not reopen settled design questions unless you identify a substantive technical problem.

I want largely autonomous development. Work through the implementation, testing and documentation without requiring me to approve routine decisions, individual commits or fixes to failing tests.

The main planned user review checkpoint is approval of three representative help cartoons before producing the rest of the illustrations.

Develop in stages on a dedicated development branch, then publish a coordinated release. Do not deploy partially completed functionality to production.

## 2. Repository and current state

Repository: `dodsonmg/dts-expense-tracker`

Production application:
https://dodsonmg.github.io/dts-expense-tracker/

Public demonstration:
https://dodsonmg.github.io/dts-expense-tracker/demo/

This is one of two related travel applications. This assignment concerns the DTS application only. Do not modify the other travel application unless separately instructed.

The application is an offline-first PWA built with React, TypeScript, Vite and IndexedDB. It has no backend, accounts or synchronization.

Before implementation:

- Inspect the current branch, working tree, remote repository, recent commits and outstanding pull requests.
- Read SPEC.md, README.md, CLAUDE.md and any other applicable repository instructions, testing documentation or development skills.
- Establish the current test and build baseline.
- Check for changes made through other development conversations.
- Preserve unrelated local and remote work.
- Establish a dedicated integration branch for this release.

The design discussion in ChatGPT did not produce any committed implementation changes for this redesign. However, other development conversations may have advanced the repository. Treat the actual current repository as authoritative.

## 3. Product background

The application helps travelers record official travel expenses, collect supporting receipts and prepare vouchers for manual entry into the Defense Travel System (DTS).

The original application was designed to support both expense collection and DTS reconciliation on a phone. It subsequently gained a much more capable exported, offline HTML worksheet that can be used on an office computer.

That worksheet fundamentally changes the preferred workflow. Phone-based reconciliation is now redundant and complicates the interface.

The public demonstration also needs improvement. Its existing simulated Review and Export screen does not correspond to an actual application screen. The demonstration is too busy and asks prospective users to interact with functionality they do not yet understand.

The redesign should address these problems as a coherent product release.

## 4. Approved concept of operations

Explicitly divide the application workflow into two halves.

### Part I — Phone: prepare, collect and organize

Before travel:

- Create a new trip.
- Manually enter the initial skeleton of anticipated expenses from DTS: flights, rental cars and hotels.
- Update these anticipated expenses as actual amounts become known. Avoid creating duplicate expenses unnecessarily.

During travel:

- Record additional expenses.
- Distinguish government travel card (GTCC) and personal expenses.
- Attach supporting receipts, PDFs, photos and screenshots.
- Record foreign-currency amounts even when the USD charge has not yet posted.
- Return to existing expenses to update USD amounts and attach supporting card evidence.
- Optionally calculate preliminary M&IE.
- Review recorded expenses and totals.

At the end of travel:

- Review outstanding USD amounts and attachments.
- Export the voucher ZIP.
- Transfer the ZIP to the computer using an approved method.

### Part II — Office computer: enter, reconcile and finish

- Extract the ZIP.
- Open Start Here.html in a supported browser.
- Work through the exported worksheet alongside DTS.
- Manually enter expenses into DTS.
- Attach the corresponding numbered receipt files.
- Mark expenses as entered in DTS.
- Resolve outstanding USD amounts as appropriate.
- Add or correct M&IE.
- Verify category totals and GTCC/Personal split disbursement against DTS.
- Save an updated HTML working copy if necessary.
- Optionally export a final Excel workbook.

This is a one-way handoff. Worksheet changes do not synchronize back to the phone.

The app does not connect to DTS, submit vouchers, approve vouchers or automatically transmit official travel information.

## 5. Approved phone application changes

### Trip management

Retain the existing trip-management functionality, including creating, selecting, renaming, archiving and deleting trips.

Add contextual help explaining how to establish a new trip and enter the anticipated DTS expenses before departure.

### Entry

Retain the existing expense-entry functionality.

Provide contextual help covering:

- Date and category.
- GTCC versus Personal payment selection.
- Foreign-currency receipt amount and USD amount.
- Vendor or receipt-reference notes.
- Two supporting attachments per expense.
- Adding an attachment or pasting a screenshot on supported browsers.
- Adding the second attachment later when a USD card charge and exchange-rate evidence become available.
- Mileage calculator and manual-entry alternative.
- Separating lodging room rate and taxes where appropriate.

The foreign-currency field is not a currency converter. The user supplies the actual USD amount when available. Do not introduce automatic exchange-rate calculation.

Preserve the existing supported attachment behavior, including replacement, removal and preview.

### List

Remove all entered-in-DTS controls from the phone interface:

- Per-expense checkboxes.
- Entered-in-DTS visual styling.
- Not-entered-only filter.
- Entered-in-DTS field in the expense editor.
- Other related phone-facing instructions.

Retain:

- USD-pending filter.
- Expense editing.
- Dates, categories, amounts, notes and payment accounts.
- Receipt markers and attachment viewing.
- Editing, replacing and adding supporting attachments.
- Mileage information.
- Existing sorting behavior unless there is a demonstrated usability problem.

Ensure that editing an older expense does not inadvertently erase its stored entered-in-DTS status.

Provide contextual help explaining the actual tags, filters and attachment markers used in the implemented interface.

### M&IE

Keep the existing calculator, but make it explicitly optional during the phone workflow.

Users can leave it until they are preparing the actual voucher at their computer.

Preserve existing calculation behavior, including multiple locations, full and partial travel days, and the assignment of M&IE to Personal reimbursement.

### Totals

Keep the Totals screen, but completely remove the DTS reconciliation fields and comparison controls from the phone interface.

Replace them with a straightforward summary of:

- Recorded USD total.
- GTCC subtotal.
- Personal subtotal.
- Category totals.
- Number of expenses with pending USD amounts.
- Appropriate indicators showing which totals are incomplete.
- Preliminary M&IE, where applicable.

Use the existing calculation functions. Do not rewrite financial calculations unnecessarily.

Make it clear that these are recorded amounts, not necessarily actual spending to date. Some expenses may be anticipated amounts, and M&IE is an allowance.

Do not suggest that a partially populated USD total is complete.

Preserve foreign-currency amounts in the underlying records. Do not sum unlike currencies or present mixed foreign-currency figures as a meaningful monetary total.

Explain that final verification against DTS takes place in the office worksheet.

### Export

Make the voucher ZIP the primary, prominent export action.

The primary interface should concisely explain:

- Which trip is being exported.
- Number of expenses.
- Receipt or attachment availability, with accurate counts and labels.
- Outstanding USD amounts.
- What the ZIP includes.
- What to do with the ZIP on the office computer.

The ZIP remains available even if there are no attachments.

Retain standalone Excel and CSV exports, but place them under a collapsed secondary section labeled something like Other export formats.

Place backup and restore under a separate collapsed section.

Ensure that the existing backup reminder still takes users directly to the relevant backup controls and opens the collapsed section as necessary.

Do not conflate the voucher ZIP with a full-device backup.

The existing JSON backup intentionally excludes receipt attachments. Explain this limitation accurately. Restore replaces all trips on the device and requires confirmation. Do not redesign the backup format as part of this assignment.

### Application naming

Use DTS Expense App in user-facing language, rather than DTS Expense Tracker.

I do not want people to feel that they are installing a tracking or surveillance application.

Audit the application title, installed app display name, Help, public demonstration and relevant documentation for consistency.

Do not rename the GitHub repository, change published URLs, change PWA identity or change storage keys merely to update the user-facing name.

Preserve the existing receipt-holding hedgehog logo.

## 6. Backward compatibility and data protection

This is a critical requirement.

Existing historical DTS reconciliation information and entered-in-DTS flags must be preserved and carried into newly exported worksheets for older trips.

Remove these controls from the phone interface, not the underlying data model.

Preserve:

- Existing trips and archived trips.
- Expenses and receipt attachments.
- M&IE segments.
- Historical DTS category and account values.
- Historical entered-in-DTS flags.
- Existing backup compatibility.
- Existing storage keys and PWA identity.
- Export compatibility.
- Existing data migration behavior.

Avoid unnecessary schema changes.

New expenses should continue to have the appropriate default not-entered status for use in the worksheet.

Verify that updating an expense in the simplified phone List does not reset its historical worksheet status.

Do not weaken data safety, calculation invariants or existing regression coverage to get tests passing.

## 7. Exported office worksheet

The worksheet becomes the exclusive interface for DTS entry tracking and reconciliation within the normal workflow.

Retain the current functionality for:

- Expense selection and entry tracking.
- Receipt viewing.
- Copying amounts and notes.
- Completing missing USD amounts.
- Editable M&IE.
- Category and reimbursement reconciliation.
- Saving updated HTML working copies.
- Exporting updated Excel workbooks.

Inspect the current implementation before making changes. Other development conversations may have introduced improvements.

In particular, there have been discussions about:

- Simple confirmation checkboxes for reconciliation rather than requiring every DTS value to be typed.
- Dragging receipts directly from the worksheet into DTS.

Do not blindly reimplement either feature. Check the actual current repository and its history. Direct drag-and-drop was reported not to work in the user's workplace browser environment and was requested to be reverted.

The supported receipt-upload workflow is to use the worksheet to identify and preview the receipt, then select or drag the corresponding actual file from the extracted receipts folder into DTS.

Do not undertake a substantial worksheet interface redesign unless required to accomplish the approved workflow.

Add self-contained contextual help to the worksheet.

All worksheet help, illustrations, styles, scripts and necessary assets must function offline when the exported package is extracted. Do not introduce CDN dependencies, remote image requests, external font dependencies or other required network access.

Saved working copies must retain the help functionality.

Preserve the original Excel workbook as a fallback for workplaces that block interactive local HTML.

## 8. Contextual help system

Replace the current FAQ-heavy phone Help experience with a concise, illustrated, screen-based help system.

Add a small, accessible question-mark control to each relevant phone screen and the trip-management interface.

Opening the question mark should display the help topic for the current screen.

Important implementation requirements:

- Opening help must not discard unfinished expense-entry data.
- Opening help must not discard unfinished List edits or staged attachments.
- Opening help must not discard unfinished M&IE edits.
- Closing help should return the user to their previous context.
- Help must not automatically interrupt users.
- Help must work offline.
- Use accessible controls, readable text and responsive layouts.
- Retain installation, updates, backup, restore and privacy guidance.
- Preserve the existing application update-check functionality and build information in Help.
- Provide a central Help index covering all topics.

Where practical, maintain shared instructional content and illustrations for use in the phone app, public demonstration and exported worksheet.

Avoid maintaining multiple independently written descriptions of the same functionality.

## 9. Cartoon visual language

We have established a cartoon-based instructional approach in another application called Forkcast (`dodsonmg/forkcast`).

The desired aesthetic is:

- Simple, minimalist, hand-drawn-looking stick figures.
- Predominantly black-and-white line artwork.
- Short dialogue.
- Understated, dry humor.
- Consistent recurring characters.
- An occasional appearance by the receipt-holding hedgehog.

The hedgehog is a mascot and occasional source of comic relief, not necessarily the main instructor in every cartoon.

If the Forkcast repository and artwork are accessible, inspect them for established character designs and visual conventions. Exact reuse of existing image files is not essential. If they are unavailable, develop compatible original stick-figure illustrations.

Avoid excessive decoration, promotional language, large amounts of dialogue or cartoons that are visually difficult to read on a phone.

The cartoons explain the concepts and practical reasons for the workflow. Real screenshots or carefully cropped screenshots of the implemented app explain precisely how to operate the controls.

Do not invent application screens or controls in instructional illustrations.

Use maintainable vector assets, preferably SVG where practical, and keep instructional text accessible.

### Required artwork review checkpoint

Before producing the full set, prepare three representative cartoons:

**A. Entry**

Cover payment selection, foreign currency, USD-pending amounts and the two attachments.

Example narrative:

A traveler records a taxi receipt in pounds. Their colleague explains that the USD field can remain blank until the charge posts. Later, the traveler updates the USD amount and attaches the card screenshot alongside the original receipt.

**B. List**

Cover the actual receipt markers, USD-pending tag, pending filter and editing existing expenses.

Example narrative:

A traveler looks at their expense list before leaving a hotel. The list reveals that a foreign transaction still needs a USD amount. They open the expense and complete it, without creating a duplicate expense.

**C. Export**

Cover the handoff between the phone and the office computer.

Example narrative:

The traveler exports the ZIP. The office colleague extracts it and opens Start Here.html. The hedgehog can appear carrying the numbered receipts.

Present these three actual illustrations for my review before producing the rest.

I want to be able to review their visual style, dialogue and instructional density, not just approve written descriptions.

If you cannot generate or render suitable artwork in your environment, report that limitation and provide reviewable SVG drafts where possible.

Continue independent engineering and documentation work around this review gate rather than stopping all development.

### Remaining phone cartoons

After the representative artwork is approved, develop the remaining topics:

1. Before departure: create a trip and enter anticipated flight, rental car and hotel expenses.
2. Recording an expense.
3. Foreign transactions and supporting evidence.
4. Reviewing the List.
5. Mileage.
6. Optional M&IE.
7. Understanding Totals.
8. Exporting the voucher package.
9. Looking after trip data: archive, delete, backup and restore.

### Office worksheet cartoons

10. Extracting and opening the ZIP.
11. Entering expenses into DTS.
12. Identifying and uploading the corresponding receipt files.
13. Finalizing M&IE.
14. Verifying category and split-disbursement totals.
15. Saving progress and returning to the worksheet later.

The numbering is an organizational aid. Combine related topics where doing so produces a clearer help experience. Avoid unnecessary duplication.

## 10. Public demonstration website

Redesign the existing `/demo/` website.

The current demonstration is too busy and too interactive. It should first explain what the app is, what problem it addresses and how the two-part workflow operates.

The audience includes colleagues who may not currently enter their own DTS vouchers but may need to in the future.

Use a neutral, practical tone. Do not make it sound like a commercial sales pitch.

The website should provide:

### Introduction

A concise explanation that this is a small, independent application for recording official travel expenses and organizing receipts before completing a voucher in DTS.

Explain offline use, local storage, and the absence of accounts or automatic DTS integration.

### Part I — On your phone

An illustrated overview of the actual application, including trip creation, expense entry, List, optional M&IE, Totals and Export.

Use accurate screenshots and approved cartoons.

### Part II — At your computer

Explain the ZIP contents, extraction, worksheet and receipt-upload workflow, DTS entry tracking, M&IE and reconciliation.

Show what the real worksheet looks like.

### Optional interactive office worksheet

Retain the opportunity to explore the actual worksheet using fictional expenses and receipts.

Continue sharing production calculation and worksheet-generation code rather than maintaining a separate imitation.

However:

- Remove the simulated interactive phone application.
- Remove the invented Review and Export screen.
- Remove sample ZIP download buttons.
- Do not require prospective users to fill out a fictional trip.
- Do not require users to interact with anything to understand the application.
- Suppress unnecessary file-export actions in the public example, without removing those actions from real exported worksheets.
- Do not access real trip storage.

Keep the interactive example subordinate to the introductory material.

### Installation and privacy

Retain clear iPhone and Android installation instructions.

Explain offline readiness, local data storage, export responsibility and backup limitations.

Use only fictional sample expenses and receipts on the public website.

Maintain the existing demonstration URL and deployment alongside the application.

## 11. Implementation sequence

Organize the work into independently reviewable stages on a coordinated integration branch.

### Stage 0 — Establish baseline

- Inspect current repository state and history.
- Run the existing test suite, lint, type checking and production build.
- Inspect the offline worksheet browser tests.
- Record any pre-existing failures separately.
- Update or establish an implementation checklist in the repository.

### Stage 1 — Functional simplification

- Update SPEC.md with the approved concept of operations.
- Simplify List.
- Simplify Totals.
- Reorganize Export.
- Clarify the optional M&IE workflow.
- Update user-facing naming.
- Preserve historical data.
- Add targeted regression tests.

Complete and test these changes before capturing final instructional screenshots.

### Stage 2 — Help architecture and screenshots

- Implement reusable help components and content organization.
- Capture screenshots from the actual implemented interfaces using fictional trip data.
- Establish the visual design and produce the three representative cartoons.
- Present the cartoons for approval.
- Continue independent engineering tasks while artwork approval is outstanding.

### Stage 3 — Phone help

- Integrate screen-specific contextual help.
- Implement the central Help index.
- Preserve update, installation, privacy and backup guidance.
- Test that unfinished work survives opening and closing help.

### Stage 4 — Office worksheet help

- Embed worksheet-specific help and approved illustrations.
- Verify completely offline operation.
- Verify that saved HTML working copies remain functional.
- Preserve worksheet calculations and export behavior.

### Stage 5 — Public website and documentation

- Replace the busy simulated phone demonstration.
- Create the concise illustrated overview.
- Retain the optional interactive office worksheet.
- Audit README.md, SPEC.md, CLAUDE.md and other relevant documentation.
- Remove outdated statements about the old phone reconciliation workflow.
- Ensure the public website, application and exported worksheet agree.

### Stage 6 — Integrated acceptance testing and release

- Complete the full regression suite.
- Run lint, type checking and production builds.
- Exercise the mobile interface and offline worksheet in a real browser.
- Verify the coordinated release meets all acceptance criteria.
- Open or finalize the release pull request.
- Ensure CI is green.
- Publish the coordinated release.
- Verify the GitHub Pages deployment and live URLs.

Stages may be divided into separate commits or pull requests targeting the integration branch. Avoid premature production deployments.

## 12. Testing requirements

Preserve all substantive existing assertions. Update tests for intentionally changed phone behavior rather than simply deleting coverage.

Add regression tests for:

### Data compatibility

- Loading trips created by older versions.
- Preservation of archived trips and attachments.
- Loading older backup files.
- Preservation of historical DTS totals.
- Preservation of historical entered-in-DTS flags when editing expenses.
- Propagation of historical DTS information into the exported worksheet.

### Phone functionality

- Correct List filtering and editing.
- Absence of the removed DTS entry-tracking controls.
- Correct category and account totals.
- Accurate USD-pending indicators.
- Correct preliminary M&IE treatment.
- ZIP as the primary export.
- Correct export counts and labels.
- Alternative export access.
- Collapsed backup and restore functionality.
- Backup reminder navigation.
- Restore confirmation behavior.

### Contextual help

- Opening and closing help.
- Preserving unfinished expense forms.
- Preserving staged receipt attachments.
- Preserving unfinished List and M&IE edits.
- Help topic availability offline.
- Accessibility and mobile layout.

### Export and office worksheet

- ZIP generation with and without attachments.
- ZIP generation with and without preliminary M&IE.
- Correct receipt filenames and attachment associations.
- Worksheet entry tracking.
- Missing USD resolution.
- Editable M&IE and recalculated totals.
- Reconciliation.
- Saving and reopening working copies.
- Final Excel generation.
- Embedded help functioning offline.
- No unexpected network requests.

### Public website

- Accurate help links.
- Screenshot and illustration availability.
- No dependency on real trip storage.
- Optional interactive worksheet functionality.
- No misleading simulated phone screens.
- No unnecessary sample ZIP download requirement.

Inspect the existing real-browser worksheet regression test and integrate it into regular CI if technically practical.

Do not weaken deployment gates or skip relevant tests merely to obtain a green result.

## 13. Acceptance criteria

The release is complete when:

- The phone and office workflows have clearly distinct responsibilities.
- Phone List and Totals contain no DTS entry-tracking or reconciliation inputs.
- Historical DTS data remains intact and is carried into the worksheet.
- M&IE remains available but optional on the phone.
- ZIP export is the obvious primary handoff mechanism.
- Secondary exports and backup/restore remain available.
- Contextual help is available without losing unfinished work.
- The cartoon style has been approved and consistently applied.
- Screenshots and help match actual application behavior.
- Office worksheet help functions entirely offline.
- The public demonstration is concise and understandable without interaction.
- The public interactive worksheet remains optional.
- No real user data is used in public examples.
- Existing installations and trip data remain compatible.
- All relevant tests and CI pass.
- The coordinated GitHub Pages deployment succeeds.
- The existing application and demonstration URLs continue to work.

## 14. Working practices and autonomy

Please work autonomously within these approved requirements.

You do not need to ask for permission to:

- Make routine implementation decisions.
- Create development branches and commits.
- Update specifications and documentation.
- Add appropriate tests.
- Diagnose and fix CI failures.
- Refactor small areas necessary for maintainability.
- Capture fictional screenshots.
- Continue to the next independent development stage.

Do seek my input for:

- The three representative cartoon illustrations.
- Any material departure from the approved product design.
- Any potentially destructive data migration.
- Any substantial new dependency or architectural change that changes the privacy or offline characteristics.
- Any unresolved issue requiring testing in my actual workplace browser environment.

Do not repeatedly ask whether to proceed after routine test successes.

Where the environment permits, use a bounded check of CI results and continue diagnosing failures as part of the development session rather than creating unnecessary recurring monitoring tasks.

Keep a persistent implementation checklist and concise decision log so development can resume without reconstructing context.

Do not include secrets, credentials or real official travel receipts in commits, screenshots, test fixtures or documentation.

## 15. Final handover

At completion, provide:

- A concise summary of implemented changes.
- Links to relevant commits and pull requests.
- Testing and CI results.
- Deployment status.
- Any unresolved limitations.
- A short manual acceptance checklist for me to exercise on my iPhone and office computer.
- Confirmation of documentation updates.
- The application and demonstration URLs.

Begin now by inspecting the repository, establishing the baseline and starting Stage 1. Do not return another proposed execution plan in place of implementation.