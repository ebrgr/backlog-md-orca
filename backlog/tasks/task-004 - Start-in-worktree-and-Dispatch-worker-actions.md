---
id: TASK-004
title: Start in worktree and Dispatch worker actions
status: To Do
assignee: []
created_date: '2026-11-15T16:20:00Z'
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
- [ ] #1 Only the validated id, its number and a listed agent name reach a command; never shell: true
- [ ] #2 Tests prove task text never reaches a command line
- [ ] #3 Confirmation before anything is created
<!-- AC:END -->
