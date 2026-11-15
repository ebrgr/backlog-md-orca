---
id: TASK-001
title: Locate the backlog CLI and read the focused workspace's tasks
status: To Do
assignee: []
created_date: '2026-11-15T16:20:00Z'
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
- [ ] #1 Binary found via setting, /opt/homebrew/bin, /usr/local/bin, ~/.bun/bin, npm prefix or login shell, in that order
- [ ] #2 One watch process per focused workspace; switching focus stops the old one
- [ ] #3 schemaVersion other than 1 is reported, not parsed
- [ ] #4 Tests with mountWorker and a fake backlog script
<!-- AC:END -->
