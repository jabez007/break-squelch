# Alpha 5A · A Place to Call Home

## Decision before implementation

Retain Vue, painted layers, CSS and native controls. [PR #13](https://github.com/jabez007/break-squelch/pull/13) merged into development at [49de82e](https://github.com/jabez007/break-squelch/commit/49de82ebea1cebebcf98cba372c436e35e6aa15b). Its tree matches the corrected branch at `2cd713f`. No outstanding dependency.

The [experience proposal](break-squelch-alpha-5-immersion-experience-design.md) asks for a continuous place. In the baseline recording, selecting the radio removes the entire room. The [Alpha 1 spike](alpha-1.md#why-vue-owns-the-scene) measured 412,647 compressed bytes for its Phaser distribution and 314–337 ms to first frame with cached art. It also needed a second input surface. A Pixi or Canvas layer could batch moving sprites, but both paintings have stationary objects. A 3D renderer would need geometry the project doesn't have. None solves the loss of context, scrolling or keyboard return. Keep a single image coordinate system and move the painting only when its hotspots aren't interactive. This trades free camera movement for reliable alignment and one input path. No new dependency or second renderer prototype.

## Walkthrough audit at 49de82e

Recorded from a clean browser through the two-way call, the next morning, a failed direct attempt, Alder, a wrong offset, a successful call and the return. Then imported the [signed watch fixture](../tests/signed.ts) through Settings. The two runs follow the same path. The final game code is [8417d07](https://github.com/jabez007/break-squelch/commit/8417d0799bbc6017b5f919074616d738dd9028a4) on `feat/a-place-to-call-home`.

| Priority and status at baseline | Evidence and decision |
| --- | --- |
| 1 · Gap | [App](../src/App.vue) and [RegionalPanel](../src/RegionalPanel.vue) swap WorldScene for article and sidebar. At 1280 × 800 the morning room is 1,517 px tall. The radio puts a second location banner beside a mission list. Keep the painting behind the rig, meter and cabinet. Put additional notes within reach on demand. |
| 2 · Gap | [WorldScene](../src/scene/WorldScene.vue) offers desktop icons and a numbered touch list. Returning targets the current suggestion even if the operator chose another object. The signed room at 320 × 740 is 3,276 px tall. Keep the native actions, restore the chosen object and give Escape the same return behavior. |
| 3 · Gap | [BasinMap](../src/BasinMap.vue) draws the actual station geometry. Packing the meter scrolls the chart away and departure sits below the channel list. Group preparation and departure with the chart. Keep historical routes distinct from estimates. |
| 4 · Gap | The receiver painting glows before the fuse works. [DeskMarks](../src/scene/DeskMarks.vue) already traces the map, kit and watch book. Make the unpowered dial and actual relay result legible in the room. |
| Addressed | [Places](../src/scene/places.ts) uses percentages on uncropped paintings. WorldScene handles time masks, entrance, weather, reduced motion, hidden tabs and failed art. Native dialogs, captions and keyboard controls already support sound-off play. |
| Addressed | [First Contact](../src/game.ts) owns repairs and evidence. [Traffic](../src/traffic.ts) dispatches [regional operations](../src/region.ts). Only the travel command crosses between sites and charges 30 minutes. [Network](../src/network.ts) and [controller](../src/controller.ts) determine the results. Preserve the existing learning and watch records. |
| Addressed | [Progress](../src/progress.ts) stores [format 6](../src/save.ts) in IndexedDB. Keep the validated instrument views and existing recovery UI. Camera position, animation and focus are transient. |
| Unknown | Independent first-time discovery, hardware performance and screen reader behavior need human checks. Browser automation can measure geometry and focus but cannot answer those questions. |

## Asset and hosting inventory

[Scene references](../src/scene/places.ts) point to [local art](../src/art). Northlight and Larch are 1942 × 809 PNGs (2,366,656 and 2,854,053 bytes). Alder, Bellweather and Quarry are 1942 × 809 WebPs (437,076, 521,534 and 624,766 bytes). Millcross and Riverbend use 1940 × 811 WebPs (673,320 and 606,230 bytes). The empty crate overlay is 674 × 432 (105,404 bytes). These are flattened paintings. A new viewpoint would need new illustration. Preserve the day masks, inline SVGs, Barlow and IBM Plex Mono.

The [mixer](../src/scene/audio.ts) filters procedural wind by location and light, suspends on hide, and separates ambience, receiver, interface and voice. The baseline includes 50 local MP3s (2,249,176 bytes). Keep the existing sources and rights documented in [Alpha 1](alpha-1.md), [2](alpha-2.md), [3](alpha-3.md), [4A](alpha-4a.md), [4B](alpha-4b.md) and [4C](alpha-4c.md). No runtime downloads from third parties.

[Vite](../vite.config.ts) targets `/break-squelch/` and hashes the bundle for the [offline worker](../src/offline-worker.js). First installation needs network access. Wait for **Offline ready** before disconnecting. A new bundle triggers a new cache even when the art is unchanged.

## Play the route

These steps contain puzzle solutions. Start the [production preview](../README.md#play-locally) and choose either sound setting. The recordings use **Play muted**, skip the longer voice sequences and stay offline after installation.

1. Find the dead receiver under the window at Northlight. Open the meter. Measure **Supply** and **After fuse**, diagnose **Open fuse**, isolate power, fit the spare and restore power. Continue. The dark dial now lights.
2. Tune to 146.520 MHz FM, listen and log Millcross. Pack the meter and ride to Larch. Measure **After fuse** and **Load input** on the tester. Diagnose the broken lead, switch off, replace it and switch on. Bring the microphone home. Connect it, advance to the next window, listen on 146.520, identify both stations and give Rowan the report.
3. Rest at Northlight. At 07:20 on day two, open the transceiver, select Millcross and call. Switch to Riverbend, take the next watch and try the direct path. The starting station has a weak path. Try a mast prediction, vertical antenna and 5 W. A different working setup can make direct contact.
4. Choose **Look around** or Escape. Open the map on the table. Pack a meter or use the loan meter at Alder. Depart at 07:30. Read the plate at 08:00, then open the relay cabinet. Compare **Coil out** with **Negative**. Diagnose the open return, isolate the supply and fit the strap. Restoring power gives 0.20 A. The three lamps light. Riverbend hasn't answered yet.
5. Choose **Radio** or step back and use the portable rig. Try **Alder output**. Transmitting on the output misses the input. Set −600 kHz and 100 Hz on 146.940 MHz FM, then call again. If the watch has changed, check **Route & plate** and try another window.
6. Step back and take the downhill trail. At 08:30, look for the slip above the set. It says 08:00, the time of the call. Inspect the log or take traffic. Reload after **Saved locally**. A saved instrument can reopen in place. From a signed watch save, try the work board, travel again or continue the closing round.

Use Tab and Enter in **List actions** for the same journey. On touch screens, use the numbers beside the painting. Escape closes a native dialog first. At an instrument it returns to the corresponding object. The browser Back button retains its normal function.

## Implementation and extension

* [WorldScene](../src/scene/WorldScene.vue) stays mounted under the site key. The optional `approach` names a point from [places](../src/scene/places.ts). During operation, the host hides the overview from assistive technology and removes its controls. A fixed crop of the same painting frames the live instrument. Small screens use a band of that crop above the controls. Leaving restores the uncropped view, list preference and focus. Missing art falls back to the same actions.
* [App](../src/App.vue) derives the active First Contact tool from the puzzle. [RegionalPanel](../src/RegionalPanel.vue) projects the saved regional view. Each uses its existing dispatcher. Opening a tool doesn't move the player. The site changes before the trail caption appears. A key or pointer dismisses the caption, and reduced motion skips it. No route runs on animation completion.
* The dial mask follows bench power. The cabinet lamps read `online(region)`. The SVG slip reads the first relay contact, with a text equivalent in the scene and details in the log. All three changes are local CSS or SVG. No new recordings, image files or audio graph. Removing a receiver still releases its hiss.
* For another stationary tool, pick coordinates in the original uncropped image. Route its typed target to the existing instrument, pass the target back as the approach and use `returnFocus` on exit. Check the same control with missing art, a keyboard, narrow touch layouts and a resumed save. Avoid storing a second copy of a game fact in the scene.

[Format 6](../src/save.ts) remains unchanged. [Recovery](../src/progress.ts) preserves unsupported progress and pauses autosave for older formats until an explicit replacement. A newer save puts this build into read-only mode. A damaged current record can fall back to the previous checkpoint. No camera data, migration or clock adjustment is needed.

## What changed on screen

| Calling Millcross in Alpha 4C | The same call in Alpha 5A |
| --- | --- |
| ![The earlier rig beside the mission list](alpha-5a/before.webp) | ![The tuned set beside the painted transceiver](alpha-5a/radio.webp) |

![The return strap is in and the relay draws 0.20 A](alpha-5a/cabinet.webp)

![Back at 08:30 with the 08:00 call pinned to the window](alpha-5a/home.webp)

![The signed watch, station log and numbered objects on a 320 pixel screen](alpha-5a/phone.webp)

The clips use the production preview at `/break-squelch/` with Chromium 161.0.8219.4 on Linux. Playwright operated the controls. Both silent captures (57 seconds before and 61 seconds after) run continuously through fresh play, import of the signed fixture and another offline reload. They are encoded at 1024 × 640, 18 fps from a 1280 × 800 viewport. The game runs independently of that video rate. The screenshots above are WebP copies of browser captures. Review media stays outside the app and offline cache.

## Performance and verification

Same host, headless Chromium, local preview, no network throttling. Fresh means a clear context until the **Inspect the circuit** button was visible. The offline reload ends at **Use transceiver** after **Saved locally** on a signed watch. Neither measure waits for every pixel to decode. Heights are the full scrollable document. The narrow runs used touch emulation and the same signed save without video. These are single paired observations subject to host noise.

| Measurement | Alpha 4C | Alpha 5A |
| --- | ---: | ---: |
| Production directory including licenses and worker, bytes (du -sb) | 11,750,168 | 11,760,935 |
| Entry JS, kB (gzip) | 712.90 (236.22) | 716.26 (237.24) |
| CSS, kB (gzip) | 44.40 (11.04) | 51.81 (12.81) |
| Cold button, 1280 × 800 | 231 ms | 185 ms |
| Offline reload, 1280 × 800 | 185 ms | 141 ms |
| Cold button, 320 and 360 × 740 | 232 / 176 ms | 140 / 159 ms |
| Offline reload, 320 and 360 × 740 | 115 / 124 ms | 100 / 132 ms |
| Signed room height, 320 and 360 px wide | 3,276 / 2,955 px | 1,515 / 1,514 px |
| Morning room height, desktop | 1,517 px | 913 px |
| Cabinet view height, desktop | 1,534 px | 842 px |

For a second comparison without recording, we opened the rig and returned to the signed watch room five times offline at 1280 × 800. Median time from issuing the Playwright click to finding the transceiver again was 73 ms before and 58 ms after. This includes automation overhead. In samples of about 900 ms beginning at that click, animation frame callbacks numbered 55–56 before and 50–55 after. Two of the five new samples included a gap of about 67 ms. An intermediate version managed only 37–38 callbacks. Isolating the moving glow over the filtered window showed its cost. Keeping that wash steady preserves the smaller equipment lights. Check the larger painting on low-power devices before release.

Video capture itself costs frames. The recorded desktop return took 105 ms before and 120 ms after, with 34 and 24 callbacks respectively. Each narrow run without capture saw 55 callbacks. These numbers describe headless playback on this host, not a guaranteed frame rate.

### Regression checks

Node 24.13.0, the lockfile dependencies and the [workflow](../.github/workflows/test.yaml) on Linux. No project formatting or complexity gate is configured. A supplemental branch count found no increase in the existing long action handlers in App and RegionalPanel. Keep broader dispatcher cleanup separate.

* Baseline passed the build, 135 unit tests and 80 Chromium scenarios.
* `npm test` passed all 136 tests. [Region tests](../tests/region.test.ts) cover rig state, historical evidence and power loss across a format 6 round trip.
* `npm run build` passed including `vue-tsc --noEmit` and the static entry check. Existing Rollup warnings about Zod comments and the entry chunk above 500 kB remain. Workflow lint, design link and whitespace checks passed.
* `npm run test:browser -- --workers=4` passed all 86 scenarios in 1.6 minutes on a standalone rerun. The longer combined capture and test process was interrupted. Both MP4 recordings decoded successfully.
* [Approach tests](../tests/approach.spec.ts) exercise Escape, keyboard travel, rapid double clicks, alignment, interrupted repairs, touch, rotation and visibility. The 320 px marker check failed on 4C (24 px circles, centers 17.4 px apart). It passes here (18 px circles, 18.7 px apart). A simulated visibility event suspended and resumed the same mixer across three returns. This doesn't test OS-level background suspension.
* [The long route](../tests/home.spec.ts) covers fresh play through the ending. The [settlement](../tests/neighbors.spec.ts), [watch](../tests/watch.spec.ts), [workshop](../tests/quarry.spec.ts) and [exam](../tests/exam.spec.ts) cases retain their delivery, timing, intervention, safety and checkpoint checks. The booking test now locates the clock-labelled button instead of the removed banner. The landing test opens the portable set from its object.

### Remaining questions

Packing a meter now leaves the map and departure in view on desktop. Long traffic, watch and workshop tools still require scrolling. On a phone, the image labels are small. The numbered buttons and text log carry the same information. CSS crops can show only part of a painted device. The controller has one illustration regardless of the selected probe. The actual reading remains in the instrument.

The route shows why the player goes to Alder and distinguishes a repair from a call. An automated run cannot say whether someone will spot the folded map without help, recognize the contact slip or want to return. No uncoached participants, screen reader session, physical phone or tablet, low-power GPU test or public Pages deployment. Browser verification is limited to Chromium.

For 5B, observe how people switch between tuning and diagnosis. Keep the same controls available to keyboard users. Leave new character staging for 5C, campaign pacing for 5D and broader device, accessibility, curriculum and release checks for Alpha 6.
