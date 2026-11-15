---
id: TASK-002
title: Task list panel grouped by status with search
status: Done
assignee:
  - '@codex'
created_date: '2026-11-15T16:20:00Z'
updated_date: '2026-11-15T17:27:00Z'
labels:
  - panel
milestone: m-0
dependencies:
  - TASK-001
documentation:
  - backlog/docs/doc-001 - Design-—-Backlog.md-panel-for-Orca.md
priority: high
ordinal: 2000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Components panel: collapsible groups in config.yml order (last status hidden unless showDone), items with id, title, labels, priority and acceptance criteria progress, local search, empty states (no workspace, no Backlog.md, CLI missing) and CLI errors. Pressing a task opens its file with editor.open.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Groups follow config.yml order; done group hidden by default
- [x] #2 Search filters by id, title and label without calling the CLI
- [x] #3 Pressing a task opens its Markdown file in Orca's editor
- [x] #4 Empty and error states covered by tests and panel.check.ts scenarios
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Build the task panel with ordered collapsible groups, local search, defensive showDone reads and snapshot states.
2. Add an optional CLI path field and a worker request that resolves task files within the workspace and opens them with workspace:write.
3. Cover panel behavior and path security with node:test and panel check scenarios.
4. Run validation, tests, typecheck, check and inspect; record evidence and move TASK-002 to In Review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented ordered collapsible groups, local id/title/label search, task metadata, all snapshot states, and safe task opening through tasks.open. Optional showDone is read in the worker only when settings:own is granted, defaults to false, and updates through tasks.changed without restarting the CLI. CLI paths and fallback filenames are canonicalized and checked against the workspace, including symlink escapes; editor.open requires a workspace-relative path. Added 29 passing node:test cases across two test files and 13 passing panel check scenarios. Validation, plugin tests, typecheck, plugin check, inspect and git diff --check passed; full evidence is in .orca/TASK-002-report.txt. Inspect requests trusted-worker execution plus storage:own, workspace:read and workspace:write; no plugin approval was performed. TASK-003 contributes the settings and settings:own capability in parallel; preserve the additive showDone snapshot and listener when merging.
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
Replaced the placeholder with a searchable task panel grouped in configured status order, hiding the final status by default and showing labels, priority and criteria progress. Task presses resolve a workspace-contained Markdown file in the worker and open it in Orca; empty, loading, CLI and schema failures show explicit messages. Verified with 29 passing node:test cases, 13 check scenarios, plugin validate/test/check/inspect and npm run typecheck; all acceptance criteria are proven. Changes remain uncommitted and await user review and acceptance.
<!-- SECTION:FINAL_SUMMARY:END -->
