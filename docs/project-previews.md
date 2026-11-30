# Project hover previews

Short screen recordings shown when hovering a project card in **My Projects**.
Assets live beside the project data, generated at dev time — Playwright and FFmpeg never ship to the browser.

## Requirements

- Node 22+ (the generator imports `src/shared/assets/projects.ts` directly)
- FFmpeg and FFprobe on `PATH` (`brew install ffmpeg`)
- `cwebp` for the WebP poster (`brew install webp`) — the Homebrew ffmpeg build has no `libwebp` encoder
- Chromium for Playwright: `pnpm exec playwright install chromium`

Dependencies are already declared as dev dependencies (`playwright`). FFmpeg is a system binary.

## Generate

```bash
pnpm previews:generate                      # all projects, skips valid assets
pnpm previews:generate --project peridotvault  # one project
pnpm previews:generate --force              # regenerate everything
```

Output per project, next to the source screenshots:

```
public/projects/<slug>/
  thumbnail.webp   # 960x600 poster, shown before hover
  preview.webm     # VP9, 30fps, no audio
  preview.mp4      # H.264 fallback (Safari)
```

Recordings are made in a temp directory under the OS temp dir and deleted after encoding, so nothing raw reaches `public/` or git.

## Configure a scenario

`scripts/previews/scenarios.json` is keyed by project slug and overrides `default`.
URL and title come from `src/shared/assets/projects.ts`; only recording behaviour is configured here.

```json
{
  "default": { "actions": [{ "type": "wait", "duration": 700 }] },
  "projects": {
    "my-project": {
      "viewport": { "width": 1440, "height": 900 },
      "actions": [
        { "type": "wait", "duration": 700 },
        { "type": "scroll", "distance": 600, "duration": 1500 },
        { "type": "hover", "text": "View demonstration" },
        { "type": "wait", "duration": 800 }
      ]
    }
  }
}
```

Actions: `wait`, `scroll` (smoothed by requestAnimationFrame), `hover`, `click`, `move`, `navigate`.
`hover`/`click` take a `selector` or a `text` label (`link` or `button`). Headless recordings show no cursor,
so prefer `hover` on elements whose own hover state is visible.

Only non-destructive interactions belong here. Never submit forms, start transactions, connect wallets,
or navigate into authenticated areas. Avoid scrolling past a login wall or cookie modal.

## Add a new project

1. Add the entry to `PROJECTS` in `src/shared/assets/projects.ts` with a `slug` (used for the asset folder).
2. Add an optional scenario in `scenarios.json`; otherwise the default scroll runs.
3. `pnpm previews:generate --project <slug>`

The card component (`src/feat/work/components/ProjectPreview.tsx`) derives every path from `slug`,
so no frontend change is needed.

## Troubleshooting

- **Timeout / blank frames** — the site is slow or blocks headless browsers. Increase the leading
  `wait` action, or raise the `page.goto` timeout in `generate.mjs`. A `networkidle` timeout is expected
  on sites with long-polling and is ignored.
- **Video shows a cookie banner** — the generator tries common accept buttons; add a `click` action with the
  banner's label at the start of the scenario.
- **`ffprobe` validation failed** — the recording was shorter than 3s. Add waits so the scenario totals 3–5s.
- **Site unreachable** — the card keeps using the static thumbnail; nothing else breaks. Existing stills live at
  `public/projects/*.png` and `ProjectPreview` falls back to them when `thumbnail.webp` fails to load.
