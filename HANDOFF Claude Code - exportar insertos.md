# Handoff for Claude Code — Export the video inserts to MP4

## Goal
I have a documentary-style animation (YouTube channel **Finca de Carabás**,
Episode 04 "PAGUMO") built as an HTML page that plays in real time. The editor's
built-in video export **is disabled on my account**, so I need my **own local
exporter** that renders each scene/insert to a **1920×1080 MP4** file — no screen
recording — so I can edit them in CapCut/DaVinci.

**Expected result:** one MP4 per scene in `export/`, 30 fps, 1920×1080, no playback
chrome, last frame frozen, at each piece's exact duration. Plus a `README.md` and a
single command (`npm run export`) that regenerates all 8 videos.

---

## Project files (all static — opens in a browser)
- `Pagumo Intro.dc.html` — entry point. Loads `support.js` (runtime),
  `animations.jsx` (animation engine) and `pagumo-intro.jsx` (my scenes).
- `pagumo-intro.jsx` — defines `window.PagumoIntro` and the **`SCENES`** object with
  every piece. **All the camera (Ken Burns) logic lives here.**
- `animations.jsx` — engine (timeline `Stage`, `useTime`, `Easing`…). Do not edit.
- `assets/pagumo-master.png` — the 1672×941 master image the camera moves across.
- `support.js` — component runtime. Do not edit.

To serve it: any static server from the project root (`npx serve .` or
`python3 -m http.server`). It must be served over **http://** (not `file://`)
because it loads modules and web fonts.

---

## Scenes to export (name → duration in seconds)
Defined in `SCENES` inside `pagumo-intro.jsx`:

| scene      | dur (s) |
|------------|---------|
| `intro-a`  | 80      |
| `intro-b`  | 80      |
| `retrato`  | 13      |
| `ciudad`   | 12      |
| `boe`      | 15      |
| `mapa`     | 15      |
| `cuaderno` | 13      |
| `cierre`   | 11      |

Read the durations from the code (`SCENES[scene].dur`) rather than hardcoding them,
in case they change.

---

## The engine "contract" (how to render an exact frame)
On load, the engine mounts:

```html
<svg width="1920" height="1080" data-om-exportable-video-with-duration-secs="N"> … </svg>
```

- That `<svg>` (with a `<foreignObject>` inside) **is the 1920×1080 canvas**.
- To **seek deterministically**, dispatch a `CustomEvent` named
  **`data-om-seek-to-time-frame`** with `detail: { time, frame }` on that svg. The
  engine **pauses** and synchronously renders that exact timestamp (React state):

```js
const svg = document.querySelector('svg[data-om-exportable-video-with-duration-secs]');
svg.dispatchEvent(new CustomEvent('data-om-seek-to-time-frame', { detail: { time: 4.5, frame: 135 } }));
```

- Total duration is in the `data-om-exportable-video-with-duration-secs` attribute.

This is exactly what you need for frame-by-frame capture.

---

## Scene selection (important)
The scene is chosen via the `scene` prop of `PagumoIntro`. In the `.dc.html` that
prop is injected by the editor's *Tweaks* host (whose default value overrides the
template attribute), so **changing the HTML attribute is not enough.**

**Do this:** add query-string support in `pagumo-intro.jsx`. The `PagumoIntro`
function currently starts:

```js
function PagumoIntro(props) {
  const scene = (props && props.scene && SCENES[props.scene]) ? props.scene : "intro-a";
  …
```

Change it to read `?scene=` first:

```js
function PagumoIntro(props) {
  const qs = new URLSearchParams(location.search);
  const qScene = qs.get('scene');
  const scene = SCENES[qScene] ? qScene
              : (props && props.scene && SCENES[props.scene]) ? props.scene : "intro-a";
  …
```

Then the exporter just loads `Pagumo Intro.dc.html?scene=boe&modo=grab`.

Also pass `modo="grabación"` (already supported): it hides the playback bar, plays
once, and **freezes at the end**. For the exporter autoplay is irrelevant (you seek
manually), but record mode guarantees the UI chrome never leaks into the capture.
(If reading `?modo=grab` too, treat any value starting with `grab` as record mode.)

---

## Recommended implementation: Playwright (headless Chromium) + ffmpeg
Most reliable path — it respects fonts, the `<foreignObject>` and the SVG grain.

Per scene:
1. `viewport` exactly **1920×1080**, `deviceScaleFactor: 1`. With the bar hidden
   (record mode) the engine scales the svg to `scale(1)`, so the capture is native
   1920×1080.
2. Navigate to `http://localhost:PORT/Pagumo%20Intro.dc.html?scene=<scene>&modo=grab`.
3. Wait until everything is ready **before** capturing:
   - `await page.waitForSelector('svg[data-om-exportable-video-with-duration-secs]')`
   - `await page.evaluate(() => document.fonts.ready)` (Cinzel/Archivo/Garamond)
   - wait for `assets/pagumo-master.png` to have `naturalWidth > 0`.
4. Read `dur` from the attribute. fps = 30. Frame count = `Math.round(dur*fps)`.
5. For each `i` from 0 to count: `time = i/fps`; dispatch the seek event; wait
   **two** `requestAnimationFrame`s (so React paints); then
   `await svgHandle.screenshot({ path: frames/00001.png })` (capture the svg element,
   which is 1920×1080).
6. Encode:
   ```bash
   ffmpeg -y -framerate 30 -i frames/%05d.png \
     -c:v libx264 -pix_fmt yuv420p -crf 16 -movflags +faststart \
     "export/<scene>.mp4"
   ```
   (1920×1080 are already even; libx264 + yuv420p = CapCut/DaVinci compatible.)
7. Clean `frames/` and move on to the next scene.

No audio: the inserts are intentionally silent (the `.m4a` audio is added in CapCut).

### Skeleton
```js
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const fs = require('fs');

const FPS = 30;
const scenes = ['intro-a','intro-b','retrato','ciudad','boe','mapa','cuaderno','cierre'];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  for (const scene of scenes) {
    await page.goto(`http://localhost:8080/Pagumo%20Intro.dc.html?scene=${scene}&modo=grab`, { waitUntil: 'networkidle' });
    const svg = await page.waitForSelector('svg[data-om-exportable-video-with-duration-secs]');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => { const i=document.querySelector('img'); return i && i.naturalWidth>0; });
    const dur = await svg.evaluate(el => +el.getAttribute('data-om-exportable-video-with-duration-secs'));
    const total = Math.round(dur*FPS);
    fs.rmSync('frames', {recursive:true, force:true}); fs.mkdirSync('frames');
    for (let i=0;i<total;i++){
      const t = i/FPS;
      await svg.evaluate((el,t)=>el.dispatchEvent(new CustomEvent('data-om-seek-to-time-frame',{detail:{time:t,frame:Math.round(t*60)}})), t);
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      await svg.screenshot({ path: `frames/${String(i).padStart(5,'0')}.png` });
    }
    fs.mkdirSync('export',{recursive:true});
    execSync(`ffmpeg -y -framerate ${FPS} -i frames/%05d.png -c:v libx264 -pix_fmt yuv420p -crf 16 -movflags +faststart "export/${scene}.mp4"`);
  }
  await browser.close();
})();
```

Make sure to implement the `?scene=`/`?modo=` reading in `pagumo-intro.jsx` (above)
so the skeleton works as-is.

---

## Required deliverables: one-command regeneration
Set up the repo so all 8 videos regenerate with a **single command**:

- `package.json` with a script, e.g.:
  ```json
  { "scripts": { "export": "node export.js" } }
  ```
  `npm run export` must: start a static server on the project root, run the
  Playwright capture for all 8 scenes, encode each with ffmpeg into `export/`, then
  stop the server and exit — fully automated, no manual steps.
- Spin the static server up **inside** `export.js` (e.g. a tiny `http-server`/
  `serve` child process or a Node static handler) so the user only types one command.
- A **`README.md`** covering: prerequisites (Node, `npx playwright install chromium`,
  ffmpeg on PATH), how to run (`npm install` then `npm run export`), where the output
  lands (`export/<scene>.mp4`), how to change fps/quality, and how to add a new scene
  (add an entry to `SCENES` in `pagumo-intro.jsx`).

---

## Alternatives (if Playwright is not viable)
- **Standalone React harness:** load React/ReactDOM UMD + `animations.jsx` +
  `pagumo-intro.jsx` and mount `React.createElement(window.PagumoIntro,{scene, modo:'grabación'})`.
  Check how `animations.jsx` exposes globals (end of the file): it must leave
  `window.Stage`, `window.useTime`, `window.Easing`, etc. on `window` before
  `pagumo-intro.jsx` loads (it reads them from `window`). Same seek + capture loop.
- **In-browser with `ffmpeg.wasm` or `CCapture.js`:** serialize the `<svg>` per frame
  (`XMLSerializer`) → `Image` → `<canvas>` → frames. More fragile with fonts/CORS;
  use only if Node is unavailable.

---

## Gotchas / acceptance criteria
- **Wait for fonts and the image** before capturing, or frames render without type.
- **Double `requestAnimationFrame`** after each seek, before the screenshot.
- **Viewport 1920×1080, deviceScaleFactor 1** → native capture, no rescale.
- **Record mode** already hides the bar (`[data-omelette-chrome]{display:none}`).
- `libx264 + yuv420p` for compatibility; `-crf 16` ≈ visually lossless.
- Verify each output: resolution 1920×1080, fps 30, **duration == `SCENES[scene].dur`**,
  no UI chrome, and the **last frame frozen** (for `cuaderno`/`intro-*` it should end
  on the notebook with "¿Origen filipino?").
- Deliver all 8 MP4s in `export/`, plus `README.md`, `package.json` and the
  `npm run export` command.

## Note
Do not change the look or the timing of the animation — this task is **only** to
build the exporter. The visual logic lives in `pagumo-intro.jsx` (`SCENES`).
