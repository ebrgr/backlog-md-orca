---
id: TASK-009
title: Filter by milestone, priority, type, label, assignee and ready
status: In Review
assignee: []
created_date: '2026-12-17T17:38:04Z'
updated_date: '2026-12-18T16:14:28Z'
labels:
  - panel
  - worker
  - tests
  - docs
dependencies: []
documentation:
  - backlog/docs/doc-001 - Design-—-Backlog.md-panel-for-Orca.md
priority: high
ordinal: 9000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Search is the only way to narrow a long list. The task list already carries milestone, priority, type, assignees and isReady, but milestones arrive as ids such as m-3, and the CLI watcher reports neither config edits nor new milestones. This adds a Filters section for those fields, shows milestone titles, and keeps the panel in step with config and milestone edits.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A collapsible Filters section offers a filter only for fields that tickets on the board use, plus ready only
- [x] #2 Milestones show their titles; priorities and types follow the order and spelling of the board config
- [x] #3 Filters combine with each other and with search, can be cleared at once, and are remembered for the same board only
- [x] #4 Editing the board config or a milestone updates statuses, filters and titles without a ticket change
- [x] #5 A remembered value that no longer exists does not hide tickets
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Verification at this branch head: orca plugin validate, test (85 passed, 0 failed), check and npm run typecheck all pass. Behavior without a filter set is unchanged from v0.1.0, including the hidden last status unless showDone is on. Next: review by the upstream maintainer; they accept, then it moves to Done.
<!-- SECTION:NOTES:END -->
