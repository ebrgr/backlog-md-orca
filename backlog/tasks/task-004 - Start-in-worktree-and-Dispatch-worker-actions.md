---
id: TASK-004
title: Start in worktree and Dispatch worker actions
status: Done
assignee:
  - '@codex'
created_date: '2026-11-15T16:20:00Z'
updated_date: '2026-11-15T17:35:00Z'
labels:
  - actions
milestone: m-0
dependencies:
  - TASK-002
  - TASK-003
documentation:
  - backlog/docs/doc-001 - Design-—-Backlog.md-panel-for-Orca.md
priority: high
ordinal: 4000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Task actions with agent choice and a confirmation step. Empty startCommand: workspace.create with the task id as name and the chosen agent. Set startCommand: terminal.create in the main workspace with {id}, {num}, {agent} substituted. Dispatch adds the dispatchPrompt with {id}, {title}, {path}.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Only the validated id, its number and a listed agent name reach a command; never shell: true
- [x] #2 Tests prove task text never reaches a command line
- [x] #3 Confirmation before anything is created
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Add validated prepare/confirm worker requests, exact previews, stale-context protection and minimal creation capabilities. 2. Add per-task agent selection and confirmation UI; refuse custom-command Dispatch because terminal.create has no prompt field. 3. Prove command isolation and confirmation with worker/panel tests and check scenarios, run all required checks, record evidence and move to In Review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented worker-owned prepare/confirm requests with single-use tokens and revalidation of id, snapshot membership, accepted/configured agents, focused workspace, settings and exact host parameters. The panel shows agent choice, exact host-call previews, Confirm/Cancel and per-task actions; Orca requires an explicit Open task button because clickable ListItems cannot contain action buttons. Commands replace only {id}, {num}, {agent} in one pass and reject all other braced placeholders; title, labels and path never enter commands or workspace names. Dispatch metadata is JSON-quoted and marked untrusted data in workspace.create.prompt. Main workspace is resolved by project.list path plus matching projectId/hostId; missing, ambiguous or truncated listings fail closed. New capabilities: workspace:create for creating worktrees, agent:launch for starting an agent through workspace.create, terminal:send for terminal.create custom commands; existing workspace:read covers context/workspace/project reads. Approved design deviation (coordinator msg_c8eade8d0b39): nonempty startCommand disables Dispatch with an explanation and is refused before host calls because terminal.create has no safe prompt channel. Follow-up idea: run startCommand then agent.launch once its resulting workspace can be identified reliably; no agent.launch or terminal typing is used now. Evidence: 52 tests pass, plugin validate/test/check, npm run typecheck and inspect all exit 0 with node_modules installed; report at .orca/TASK-004-report.txt. No open questions; acceptance remains pending.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
created: 2026-11-15T17:35:00Z

---

Accepted by the user on 2026-11-15, including the new access workspace:create, agent:launch and terminal:send (kept for the optional startCommand) and the documented deviation: Dispatch is unavailable when startCommand is set.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added confirmed Start and Dispatch actions with worker-side validation, exact previews, safe prompt delivery and minimal capabilities. All three acceptance criteria are covered by hostile-data, invalid-input, stale-context, host-availability and mounted-panel confirmation tests; all 52 tests and required checks pass. Dispatch with a custom command is intentionally unavailable under the coordinator-approved API limitation; changes remain uncommitted and await user acceptance in In Review.
<!-- SECTION:FINAL_SUMMARY:END -->
