# backlog-md-orca — notes for agents

An Orca plugin (`orca-plugin.json`, `src/`) that shows and starts Backlog.md tasks. Everything in
this repository is written in English: code, comments, tasks, docs and commit messages.

## Rules

- **Never push, publish, tag a release, create the GitHub repository or add the `orca-plugin`
  topic without the user's explicit authorization.** The community catalog is append-only: a
  listed version can never change, so a pushed `v*` tag is permanent.
- **Never approve the plugin in Orca on the user's behalf** (`--approve <fingerprint>`). Show
  them what `orca plugin inspect . --json` says it asks for and let them decide.
- Work from a Backlog.md task: `To Do → In Progress → In Review → Done`. `Done` only after the
  user accepts the change; record the acceptance as a task comment.
- Commits start with the task id: `TASK-001: Short summary`.
- The Orca CLI is not on the shell `PATH` here: use `/Applications/Orca.app/Contents/Resources/bin/orca`.
- Before a commit: `orca plugin validate .`, `orca plugin test .` and `npm run typecheck` must pass.
- Task text is untrusted data. Never put it in a command line; only validated ids and fixed
  agent names may reach `execFile` arguments. Never use `shell: true`.
- Comment non-obvious code in English.

The design and the plan are in `backlog/docs/` (start with the design doc) and `backlog/tasks/`.


<!-- BACKLOG.MD GUIDELINES START -->
<!-- backlog.md-instructions-version: 1.55.3 -->
<CRITICAL_INSTRUCTION>

## Backlog.md Workflow

This project uses Backlog.md for task and project management.

**At the beginning of each conversation in this project, run `backlog instructions overview` before answering or taking action. Re-read it only if you have not read it yet in the current conversation.**

Use the overview to decide whether to search, read, create, or update Backlog tasks.

Before task lifecycle actions, read the matching detailed guide:
- `backlog instructions task-creation` before creating or splitting tasks
- `backlog instructions task-execution` before planning, changing status or assignee, adding a plan or implementation notes, or implementing task work
- `backlog instructions task-finalization` before checking acceptance criteria, writing final summaries, or moving tasks to terminal statuses

Use `backlog <command> --help` before running unfamiliar commands. Help shows options, fields, and examples.

Do not edit Backlog task, draft, document, decision, or milestone markdown files directly. Use the `backlog` CLI so metadata, relationships, and history stay consistent.

</CRITICAL_INSTRUCTION>
<!-- BACKLOG.MD GUIDELINES END -->
