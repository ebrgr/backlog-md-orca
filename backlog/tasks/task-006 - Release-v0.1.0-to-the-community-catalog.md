---
id: TASK-006
title: Release v0.1.0 to the community catalog
status: Done
assignee: []
created_date: '2026-11-15T16:20:00Z'
updated_date: '2026-11-15T19:28:00Z'
labels:
  - release
milestone: m-0
dependencies:
  - TASK-005
documentation:
  - backlog/docs/doc-001 - Design-—-Backlog.md-panel-for-Orca.md
ordinal: 6000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Only with the user's explicit authorization for each step: create the public GitHub repository ebrgr/backlog-md-orca, push, tag v0.1.0, add the orca-plugin topic, check https://www.onorca.dev/plugins/ebrgr/backlog-md-orca. The catalog is append-only: a listed version never changes.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 User authorized repository creation, push, tag and topic
- [x] #2 Listing page shows v0.1.0
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Pushed main c98096f..4054862, tag v0.1.0 (annotated, 408122c -> 4054862), topic orca-plugin. Catalog release entry: contentHash f4671de67f80f4c986af4b844b76a605aca80c2b3bc848f0a26e6b01914c08e8, minimumOrca 1.4.259. Listing https://orca.dev/plugins/ebrgr/backlog-md-orca (onorca.dev redirects there) shows 0.1.0. Announced upstream: https://github.com/MrLesk/Backlog.md/issues/1210 (Community tools listing request).
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
created: 2026-11-15T19:27:00Z

---

User authorized push, tag v0.1.0 and the orca-plugin topic on 2026-11-15; the repository already existed (public, created by the user).

---

created: 2026-11-15T19:28:00Z

---

Accepted by the user on 2026-11-15; v0.1.0 milestone complete.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
v0.1.0 published to the Orca community catalog from tag v0.1.0 at 4054862, with the user's authorization for each step; the listing shows 0.1.0. Requested a Community tools listing in the Backlog.md README (issue #1210).
<!-- SECTION:FINAL_SUMMARY:END -->
