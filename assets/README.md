# Artwork and capture sources

`icon.png` (256×256) and `cover.png` (1600×1000) are original geometric artwork drawn with macOS AppKit. Regenerate from the repository root:

```sh
swift assets/render-artwork.swift
```

The cover is an illustration, including the counter. It uses only the invented task ids TASK-12, TASK-18 and TASK-24 and the invented titles in the rendering script. It contains no captured application data and no third-party logos or artwork.

Screenshots are unmodified Orca scenario captures from `src/panel.check.ts`, rendered with a stand-in host. They do not load the plugin, invoke a real worker, create worktrees, or read the current project's tasks. Hide or minimize Orca before capturing:

```sh
orca plugin shot . --scenario catalogGrouped --theme light --width 1280 --height 800 --out assets/screenshots/grouped-light.png --json
orca plugin shot . --scenario catalogGrouped --theme dark --width 1280 --height 800 --out assets/screenshots/grouped-dark.png --json
orca plugin shot . --scenario catalogConfirmation --theme light --width 1280 --height 1000 --out assets/screenshots/confirmation-light.png --json
orca plugin shot . --scenario catalogDispatch --theme dark --width 1280 --height 1000 --out assets/screenshots/dispatch-dark.png --json
```

On this Mac use `/Applications/Orca.app/Contents/Resources/bin/orca` when `orca` is not on PATH. The `catalog*` scenarios contain only invented tasks and the fake project id `demo`; they provide their own `tasks.get` response. Confirmation previews are static fixture data and never call `tasks.confirm`.

Before distributing, open every PNG and inspect the entire image for real task titles, paths, usernames and project information. Check dimensions using `sips -g pixelWidth -g pixelHeight assets/*.png assets/screenshots/*.png`. Live status-bar imagery is omitted because it requires a running plugin; its behavior is documented in the main README and the cover counter is labeled as an illustration.

Capture findings on Orca 1.4.259: scenario captures ignore `--height`; output height follows rendered panel content. The catalog fixture has six fictional tasks so the grouped panels reach 942 px high (confirmation panels: 944 px). The coordinator captured the final files by restoring and re-minimizing Orca immediately before each capture; hiding the application alone was unreliable. All four captures applied their requested theme. Do not pad or upscale a short capture.
