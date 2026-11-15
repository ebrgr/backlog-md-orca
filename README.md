# Backlog.md for Orca

An [Orca](https://orca.dev) plugin for projects that track their work with
[Backlog.md](https://github.com/MrLesk/Backlog.md).

> **Status:** in development, not published yet. The plan lives in this repository's own
> Backlog.md (`backlog/`), starting with the design doc.

## What it will do

**Read (v0.1)**

- A right-sidebar panel listing the focused workspace's tasks, grouped by the statuses in its
  `backlog/config.yml`. Each worktree shows the tasks of its own branch.
- Local search by id, title and label.
- Pressing a task opens its Markdown file in Orca's editor.
- A status-bar counter for one status you choose (for example "In Review").

**Act (v0.1)**

- **Start in worktree:** creates an Orca workspace for the task and opens Claude or Codex in it,
  or runs your project's own start command.
- **Dispatch worker:** the same, with a prompt built from the task.

## Requirements

- Orca 1.4.259 or newer.
- The `backlog` CLI (1.55 or newer, for `--json`). Orca started from the Finder does not see
  Homebrew's `PATH`, so the plugin also looks in the usual install folders, and a setting can
  point to the binary.

## Develop

```sh
orca plugin validate .
orca plugin dev watch .    # loads this folder into Orca and streams logs and reloads; Ctrl-C unloads it
orca plugin test .         # panel and worker tests in Node
orca plugin check .        # renders the panel with the worker in each src/panel.check.ts state
npx tsc -p .               # type-check against the typings in .orca/types
```

The panel (`src/panel.tsx`) draws the UI; the worker (`src/worker.ts`) runs the `backlog` CLI and
answers the panel through `plugin.request`. `src/protocol.ts` types both sides. Orca transpiles
both on load, so there is no build step.

## License

[MIT](LICENSE)
