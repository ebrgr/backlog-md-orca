---
id: TASK-003
title: Status-bar counter and plugin settings
status: To Do
assignee: []
created_date: '2026-11-15T16:20:00Z'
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
- [ ] #1 Counter updates on every --watch list and hides when the workspace has no Backlog.md
- [ ] #2 All settings appear under the plugin in Orca's Settings and are read by the worker
<!-- AC:END -->
