---
id: TASK-002
title: Task list panel grouped by status with search
status: To Do
assignee: []
created_date: '2026-11-15T16:20:00Z'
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
- [ ] #1 Groups follow config.yml order; done group hidden by default
- [ ] #2 Search filters by id, title and label without calling the CLI
- [ ] #3 Pressing a task opens its Markdown file in Orca's editor
- [ ] #4 Empty and error states covered by tests and panel.check.ts scenarios
<!-- AC:END -->
