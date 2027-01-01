# Alpha 5A · A Place to Call Home

## Decision before implementation

Retain Vue, painted layers, CSS and native controls. [PR #13](https://github.com/jabez007/break-squelch/pull/13) merged into development at [49de82e](https://github.com/jabez007/break-squelch/commit/49de82ebea1cebebcf98cba372c436e35e6aa15b). Its tree matches the corrected branch at `2cd713f`. No outstanding dependency.

The [experience proposal](break-squelch-alpha-5-immersion-experience-design.md) asks for a continuous place. In the baseline recording, selecting the radio removes the entire room. The [Alpha 1 spike](alpha-1.md#why-vue-owns-the-scene) measured 412,647 compressed bytes for its Phaser distribution and 314–337 ms to first frame with cached art. It also needed a second input surface. A Pixi or Canvas layer could batch moving sprites, but both paintings have stationary objects. A 3D renderer would need geometry the project doesn't have. None solves the loss of context, scrolling or keyboard return. Keep a single image coordinate system and move the painting only when its hotspots aren't interactive. This trades free camera movement for reliable alignment and one input path. No new dependency or second renderer prototype.

## Walkthrough audit at 49de82e

Recorded from a clean browser through the two-way call, the next morning, a failed direct attempt, Alder, a wrong offset, a successful call and the return. Then imported the [signed watch fixture](../tests/signed.ts) through Settings. The two runs use the same controls and captures described below.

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
