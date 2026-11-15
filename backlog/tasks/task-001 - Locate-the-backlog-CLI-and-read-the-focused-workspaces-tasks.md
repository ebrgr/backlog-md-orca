---
id: TASK-001
title: Locate the backlog CLI and read the focused workspace's tasks
status: Done
assignee:
  - '@codex'
created_date: '2026-11-15T16:20:00Z'
updated_date: '2026-11-15T17:17:00Z'
labels:
  - worker
milestone: m-0
dependencies: []
documentation:
  - backlog/docs/doc-001 - Design-—-Backlog.md-panel-for-Orca.md
priority: high
ordinal: 1000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Worker side of reading: resolve the backlog binary (setting, usual folders, login shell), find the focused workspace and its path, run 'backlog task list --json --watch' there, cache the latest list with the configured statuses, restart on workspace.changed and stop when the plugin is disabled. Replace the scaffold's counter example.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Binary found via setting, /opt/homebrew/bin, /usr/local/bin, ~/.bun/bin, npm prefix or login shell, in that order
- [x] #2 One watch process per focused workspace; switching focus stops the old one
- [x] #3 schemaVersion other than 1 is reported, not parsed
- [x] #4 Tests with mountWorker and a fake backlog script
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Replace the counter contract with task snapshots and implement ordered CLI discovery, focused-workspace watching, JSON framing, statuses, and lifecycle cleanup. 2. Add fake-CLI worker tests and a minimal compiling panel placeholder; add private TypeScript tooling. 3. Validate, test, typecheck, inspect requested capabilities, record evidence, and move TASK-001 to In Review without committing.

4. Apply review follow-up: use a single-line Claude import, install with bin-links=false, document JSON status precedence and the YAML fallback subset, and regenerate checks and inspection with node_modules present.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented tasks.get/tasks.changed snapshots, ordered CLI discovery, focused-workspace watch lifecycle, complete streamed JSON parsing, schema rejection, configured statuses, and explicit empty/error states. Ten tests cover fake CLI replacement lists, watcher termination on focus switch and deactivate, unchanged-focus events, schema mismatch, missing/error CLI, workspace/config absence, discovery precedence, settings override, framing and YAML statuses. Private TypeScript tooling includes @types/node for Node built-in imports; node_modules remains ignored. Review fixes: CLAUDE.md is a regular file containing only @AGENTS.md and a newline; project .npmrc sets bin-links=false and dependencies were freshly reinstalled. find node_modules -type l prints nothing. With executable links disabled, npx tsc -p . fails because it cannot resolve the local compiler; use npm run typecheck, which directly runs node node_modules/typescript/bin/tsc -p . and passes. The coordinator must update the pre-commit rule to npm run typecheck. Orca plugin validate, ten tests, typecheck and inspection all pass with node_modules left in place. Current Backlog task-list JSON has schemaVersion, kind and tasks but no configured statuses; worker prefers response.statuses when present and otherwise reads config.yml. The fallback supports a top-level statuses key with a single-line flow sequence or indented block sequence of plain, single-quoted or JSON-compatible double-quoted strings; YAML aliases, anchors, multiline flow sequences and block scalars are unsupported. The code comment documents this subset, and the fake CLI statuses test now proves JSON statuses bypass unsupported YAML config syntax. Requested access remains trusted-worker, storage:own and workspace:read; nothing was approved. Settings UI remains TASK-003 and full grouped panel UI remains TASK-002.

Pre-commit rule in AGENTS.md changed from 'npx tsc -p .' to 'npm run typecheck' because bin-links=false removes node_modules/.bin.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
created: 2026-11-15T17:17:00Z

---

Accepted by the user on 2026-11-15 after review, together with the review fixes (CLAUDE.md as @AGENTS.md import, .npmrc bin-links=false with npm run typecheck as the pre-commit type check, JSON statuses preferred over config.yml). Requested access: storage:own + workspace:read.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Replaced the counter worker with a focused-workspace Backlog.md watcher and typed snapshots; all four acceptance criteria and review follow-up fixes are verified. Ten tests, plugin validation, npm run typecheck and plugin inspection pass with node_modules present and no symlinks. TASK-001 remains In Review with uncommitted changes; update the pre-commit typecheck command from npx tsc -p . to npm run typecheck.
<!-- SECTION:FINAL_SUMMARY:END -->
