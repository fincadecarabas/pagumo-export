# Pagumo Export — CLAUDE.md

## What this is

A single documentary-style animated piece for the YouTube channel **Finca de
Carabás**, Episode 04 ("El misterio del apellido fantasma · PAGUMO"). It's
built as a `.dc.html` component — a browser-native format from the "Omelette"
(`x-dc`) component runtime, not a bundled JS app. There is no build step, no
`package.json`, and no test suite (yet — see "Pending work" below).

One base image (`assets/pagumo-master.png`, 1672×941) is the entire visual
source. Every scene is a slow Ken Burns camera move (pan/zoom) across regions
of that one image, with animated text captions, a voice-wave motif, a map
pulse/route line, and a gold underline — all driven by time, not by editing
the image itself.

## File map

| File | Role | Edit? |
|---|---|---|
| `Pagumo Intro.dc.html` | Entry point. Loads `support.js`, then `animations.jsx` + `pagumo-intro.jsx` via `<x-import>`. Declares the `scene`/`modo` editor props. | Rarely — only to change editor-exposed props. |
| `pagumo-intro.jsx` | **All the content lives here.** Defines `SCENES` (camera keyframes, captions, per-scene motifs) and the `Scene`/`PagumoIntro` components. | Yes — this is where changes happen. |
| `animations.jsx` | Reusable timeline/animation engine: `Stage`, `Sprite`, `TextSprite`, `ImageSprite`, `RectSprite`, `VideoSprite`, `useTime`, `useTimeline`, `Easing`, `interpolate`, `animate`. Exposes everything on `window` (read by `pagumo-intro.jsx`). Has a usage-doc comment block at the top. | No — treat as a stable library. |
| `support.js` | Generated component runtime (`x-dc`/`DCLogic` host, prop injection, etc). Header says `GENERATED from dc-runtime/src/*.ts — do not edit. Rebuild with 'cd dc-runtime && bun run build'.` | **Never** — regenerate from its own source repo if it ever needs to change; that source isn't part of this repo. |
| `assets/pagumo-master.png` | The single master image every camera move crops/zooms into. | Only if replacing the source artwork; scene coordinates below are tuned to this exact image. |
| `uploads/` | Raw uploads from the editor session (duplicate of the master image plus two extras: `imagen.png`, `imagen-6cbf5c9b.png`). Not referenced by code. | Leave as-is; it's incidental editor state, not a dependency. |
| `HANDOFF Claude Code - exportar insertos.md` | A handoff brief describing a **not-yet-built** MP4 exporter (Playwright + ffmpeg). See "Pending work". | Reference doc; update if the export approach changes. |
| `Pagumo Intro.dc.html`, `.jsx` files together | Constitute one `.dc.html` "project" as understood by the Omelette editor. | — |

## How scenes work (`pagumo-intro.jsx`)

- `SCENES` is a plain object keyed by scene id (`intro-a`, `intro-b`,
  `retrato`, `ciudad`, `boe`, `mapa`, `cuaderno`, `cierre`). Each entry has:
  - `label`, `dur` (seconds) — **`dur` is the source of truth for length**;
    never hardcode a scene's duration elsewhere, read `SCENES[scene].dur`.
  - `cams`: an array of `{ t, cx, cy, z }` keyframes. `cx`/`cy` are the
    fractional (0–1) coordinates of the point of interest *within the master
    image*; `z` is zoom. `camAt()` interpolates between keyframes with a
    smootherstep easing (`smoother()`), which is what produces the
    "rest at both ends, drift in the middle" documentary feel — don't swap
    in a linear or bouncy ease here.
  - `caps`: caption windows (`start`, `end`, `eyebrow`, `title`, `sub`,
    optional `center`), rendered by `Chyron`.
  - Optional per-scene motifs: `wave` (VoiceWave time window), `manila`
    (ManilaPulse time window), `route` (RouteLine config, map arc from/to
    fractional coords), `underline` (Underline config, a/b fractional coords
    it draws a gold line between).
- `camAt(scene, t)` and `project(cam, fx, fy)` are the only pieces of math
  that map fractional image coordinates to the 1920×1080 canvas — any new
  camera-relative overlay should go through `project()`, not hand-rolled math.
- `windowOpacity(t, start, end, fadeIn, fadeOut)` is the shared fade-in/out
  ramp used by every overlay component (`Chyron`, `VoiceWave`, `ManilaPulse`,
  `RouteLine`, `Underline`). Reuse it for new overlays instead of writing a
  new fade calculation.
- Brand palette is defined once at the top (`GOLD`, `GOLD_BRIGHT`, `GOLD_HI`,
  `IVORY`, `INK`) — reuse these constants rather than introducing new hex
  literals.
- Canvas is fixed at `W = 1920, H = 1080`.

### Adding or editing a scene
1. Add/edit an entry in `SCENES`. Tune `cams` keyframes by eyeballing
   fractional coordinates against `assets/pagumo-master.png` (open the image
   at full res to find `cx`/`cy` for a region of interest).
2. Keep camera moves slow and smooth — this is a documentary/archival tone,
   not a fast cut. Existing scenes use ~8s travel + ~5s near-static rest for
   cutaway shots (`intro-a`/`intro-b`), or one continuous slow push for
   single-detail inserts.
3. Add the scene id to the `options` array in the `data-props` JSON on
   `Pagumo Intro.dc.html` (the `scene` enum) so it's selectable in the editor.
4. Do not touch `animations.jsx` or `support.js` to make a scene change —
   if you think you need to, the change probably belongs in `pagumo-intro.jsx`
   instead.

## Running / previewing

This only works over `http://`, not `file://` (it loads ES modules and
Google Fonts). Serve the project root with any static server, e.g.:

```bash
npx serve .
# or
python3 -m http.server
```

Then open `Pagumo Intro.dc.html` (URL-encode the space: `Pagumo%20Intro.dc.html`).

- `scene` prop selects which scene plays (editor dropdown in the `.dc.html`
  Tweaks panel, or eventually a `?scene=` query param — see Pending work).
- `modo` prop: `"editor"` (default, playback controls + loop, for previewing)
  vs `"grabación"` (hides the control chrome, autoplays once, freezes on the
  last frame — meant for clean capture).

## Pending work (see the HANDOFF doc)

`HANDOFF Claude Code - exportar insertos.md` specifies a still-unbuilt local
MP4 exporter because the editor's built-in video export is unavailable on
this account. Summary of what's asked for, if picking this up:

- Add `?scene=`/`?modo=` query-string support to the top of `PagumoIntro()` in
  `pagumo-intro.jsx` (query string wins over the `props` value) so an
  external script can select scene/mode by URL alone.
- Build a Playwright (headless Chromium) + ffmpeg exporter that, per scene:
  navigates to `Pagumo Intro.dc.html?scene=<id>&modo=grab`, waits for the
  `svg[data-om-exportable-video-with-duration-secs]` element, fonts
  (`document.fonts.ready`), and the master image to load, then for each frame
  dispatches a `data-om-seek-to-time-frame` CustomEvent (`{ time, frame }`) on
  that `<svg>`, waits two `requestAnimationFrame`s, and screenshots the `<svg>`
  at 1920×1080 (viewport 1920×1080, `deviceScaleFactor: 1`, 30fps). Encode
  frames with `ffmpeg -framerate 30 ... -c:v libx264 -pix_fmt yuv420p -crf 16`.
- Wire it up as `npm run export` (`package.json` + an `export.js` that starts
  its own static server, runs the capture for all 8 scenes, encodes, cleans up
  `frames/`, and exits) plus a `README.md` covering prerequisites (Node,
  `npx playwright install chromium`, ffmpeg on PATH) and usage.
- Do not change the animation's visual look or timing while building this —
  it's exporter-only work. The full engine "contract" (event names, attribute
  names, frame-capture recipe, and a working skeleton script) is spelled out
  in the HANDOFF doc — read it before implementing.

## Conventions / constraints

- **Never edit `support.js`.** It's generated output from a separate
  `dc-runtime` repo (not present here); hand-edits will be silently
  overwritten and drift from the real source.
- **Avoid editing `animations.jsx`** unless the task is explicitly about the
  animation engine itself, not a specific scene. It's meant to be a stable,
  reusable library across future `.dc.html` projects, not this project's
  scratch space.
- Content in `pagumo-intro.jsx` is in Spanish (captions, comments, labels) —
  match that when adding scenes or captions.
- No audio is embedded in this piece by design — audio is added later in
  CapCut/DaVinci during editing. Don't add `VideoSprite`/audio elements to
  `pagumo-intro.jsx` scenes.
- There is currently no linter, formatter, or test suite configured in this
  repo. Verify changes by serving the page and visually checking the scene
  in a browser (see "Running / previewing").
