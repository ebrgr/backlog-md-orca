---
id: TASK-005
title: README, icon, cover and screenshots
status: Done
assignee:
  - '@codex'
created_date: '2026-11-15T16:20:00Z'
updated_date: '2026-11-15T19:24:00Z'
labels:
  - docs
milestone: m-0
dependencies:
  - TASK-004
documentation:
  - backlog/docs/doc-001 - Design-—-Backlog.md-panel-for-Orca.md
ordinal: 5000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
English README with install, permissions (from orca plugin inspect) and settings; square PNG icon 128-256 px; cover 1600x1000; up to 6 screenshots 1280x800+, light and dark, made-up tasks only.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 orca plugin validate passes with icon, cover and screenshots
- [x] #2 No real project data in any image
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Verify implementation, manifest schema, and inspected permissions.
2. Write the English README (coordinator owns its final editorial pass) and original icon/cover artwork.
3. Capture four fictional catalog scenarios in light/dark themes, including worktree and Dispatch confirmation; independently inspect every PNG and its dimensions. Omit live status-bar imagery per coordinator instruction and illustrate/document the counter instead.
4. Run validate, test, typecheck, check, and inspect; record per-image evidence and move TASK-005 to In Review without committing.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented original AppKit icon and cover (256x256 and 1600x1000), inspected both PNGs, and prepared four catalog screenshot scenarios and manifest declarations. All 52 existing tests and npm run typecheck pass. The coordinator now owns README.md for an editorial pass; do not overwrite it. Isolated screenshots are pending Orca being hidden/minimized. Coordinator authorized omitting live status-bar imagery; no plugin was loaded, enabled, or approved.

Verification: orca plugin validate ., orca plugin test . (52/52), npm run typecheck, orca plugin check . (including catalogGrouped/catalogConfirmation/catalogDispatch), and orca plugin inspect . --json all exited 0 with node_modules installed. Evidence: .orca/TASK-005-report.txt and separate command logs.

Image-by-image privacy review: opened every final PNG with the image viewer and compared visible content with the local artwork script or catalog fixtures, then checked all dimensions with sips.
- assets/icon.png: 256x256; original rounded geometric list glyph, no text or project data.
- assets/cover.png: 1600x1000; original drawing with invented TASK-12 Add login rate limit, TASK-18 Improve search hints, TASK-24 Test keyboard shortcuts, and a labeled illustrated counter; no captured app data, paths or usernames.
- assets/screenshots/grouped-light.png: 1280x942; light catalogGrouped replay, only invented TASK-12/15/18/21/24/27 titles, statuses and labels; no real task, project, path or username.
- assets/screenshots/grouped-dark.png: 1280x942; same six invented records in dark catalogGrouped replay; no real project data.
- assets/screenshots/confirmation-light.png: 1280x944; light catalogConfirmation replay with invented records and workspace.create preview for fake project demo, task-12 and claude; no real project data.
- assets/screenshots/dispatch-dark.png: 1280x944; dark catalogDispatch replay with invented records and fake demo/task-12/claude preview plus fictional task prompt; no real project data.

The coordinator completed the README editorial pass, added three extra fictional tasks to the screenshot fixture, and captured all four final screenshots with themeApplied=true. This worker independently opened all four final screenshots and verified dimensions. Scenario --height is ignored: capture height follows panel content. Restoring and re-minimizing the actual Orca window immediately before each capture was required; app hiding alone was unreliable. No images were padded or upscaled. Retake instructions are in assets/README.md.

Authorized deviation: live status-bar imagery omitted by coordinator instruction because it requires a running plugin and could expose real workspace data; the README documents the counter and the cover shows an explicitly illustrated counter. Four screenshots fit the six-image limit. No other design deviation or open technical question. No plugin approval, loading, enablement, commit, push, publish or tag performed by this worker; changes remain uncommitted. User acceptance is still required before Done.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
created: 2026-11-15T19:24:00Z

---

Accepted by the user on 2026-11-15: README (humanizer pass), original icon and cover, four fictional-data screenshots (1280x942/944), manifest declarations.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added an accurate English README, original 256px icon and 1600x1000 cover, and four declared light/dark Orca scenario screenshots. Every image was visually inspected and contains only original artwork or fictional task data; all required checks passed, including 52 tests. Changes are uncommitted and ready for user review; live status-bar imagery was omitted with coordinator authorization and the counter is documented/illustrated instead.
<!-- SECTION:FINAL_SUMMARY:END -->
