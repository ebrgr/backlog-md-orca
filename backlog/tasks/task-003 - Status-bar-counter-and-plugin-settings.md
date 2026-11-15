---
id: TASK-003
title: Status-bar counter and plugin settings
status: Done
assignee:
  - '@codex'
created_date: '2026-11-15T16:20:00Z'
updated_date: '2026-11-15T17:27:00Z'
labels:
  - status-bar
milestone: m-0
dependencies:
  - TASK-001
documentation:
  - backlog/docs/doc-001 - Design-—-Backlog.md-panel-for-Orca.md
ordinal: 3000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Status-bar item with the count of tasks in counterStatus (default: second-to-last status); pressing it opens the panel. Contribute the settings from the design doc (backlogPath, counterStatus, showDone, startCommand, dispatchPrompt, agents).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Counter updates on every --watch list and hides when the workspace has no Backlog.md
- [x] #2 All settings appear under the plugin in Orca's Settings and are read by the worker
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Verify Orca settings and status-bar manifest schemas and generated APIs. 2. Contribute all six design settings and a counter; read settings at startup and react to changes. 3. Add worker tests for settings, counter statuses, replacement watch lists and hidden states without editing panel files. 4. Leave click unwired per coordinator decision because Orca has no panel-open API; use a right-sidebar tooltip. 5. Run required checks, capture evidence and move TASK-003 to In Review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented all six settings and settings:own using the installed Orca manifest schema; dispatchPrompt is multiline with the exact design default. Worker reads all settings at startup/refresh, reloads on settings.onDidChange, and exposes the values in optional TaskSnapshot.settings for additive panel/action integration. Serialized statusBar.update calls count exact status matches on each replacement watch list, default to the second-to-last configured status, and hide for loading, missing Backlog.md, no workspace, missing CLI and error states. Counter text respects Orca length/control-character limits. Verified with 16 mountWorker/mockHost tests using the fake backlog script, including 3 In Review to 1 In Review, configured statuses, zero counts, live changes/restarts and explicit backlogPath. Deviation approved by coordinator: count has no click command; worker APIs have no panels.open and sidebar.right.toggle cannot target this panel. Tooltip directs users to the right sidebar; follow-up is to wire a click when Orca adds a targeted panel-open API. No subprocess workaround or added action capability. Settings UI contribution was schema-validated and defaults exercised through the mock host; no plugin approval or enabled-runtime UI interaction was performed. Panel files untouched; no commits, pushes, tags or approvals.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
created: 2026-11-15T17:27:00Z

---

Accepted by the user on 2026-11-15 after review of the integrated TASK-002 + TASK-003 merge (35 tests, validate, typecheck, check and inspect passing). Requested access accepted: storage:own, workspace:read, workspace:write, settings:own.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added six configurable plugin settings and a watch-driven status-bar task counter, with settings reloads and hidden unavailable states. All 16 tests, typecheck, validation and panel rendering checks pass; inspection confirms only storage:own, workspace:read and settings:own capabilities. Coordinator-approved deviation: clicking is unwired pending a targeted Orca panel-open API; tooltip points to the right sidebar. Changes remain uncommitted for user review; evidence is in .orca/TASK-003-report.txt.
<!-- SECTION:FINAL_SUMMARY:END -->
