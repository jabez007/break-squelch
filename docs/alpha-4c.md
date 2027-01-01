# Alpha 4C · The Things We Build

Start from [Alpha 4B](https://github.com/jabez007/break-squelch/pull/12), merged at [a08516b](https://github.com/jabez007/break-squelch/commit/a08516b0515f9aa35799462770653f49aab7d44f). Its tree includes the corrections through `6d8e221`. [14533cb](https://github.com/jabez007/break-squelch/commit/14533cbcc7011a22ff8d83da048ee8199cdb0f7b) contains the implementation and tests on `feat/the-things-we-build`. There are no new dependencies or unmerged prerequisites.

The [narrative draft](break-squelch-alpha-4c-quarry-and-epilogue.md) gives Tomas and Ev the same small gesture. Each starts to reach for a tool, stops, and gives someone else room to work. Both scenes need the player to do something first.

## Playable walkthrough

[Run the production preview](../README.md#play-locally) and wait for **Offline ready**. Either sound choice works. Use the labelled buttons or **List actions** on each painting. These directions start after you sign Standing Watch and return to Northlight. They include puzzle solutions.

### The short route

Choose **Join The Basin Is Listening**. You can skip Quarry, extra investigation, the Toolkit and the exam. **Not yet** leaves the station open.

1. Take the mic or listen. Tune **Riverbend 146.550**, FM. Try the vertical on the mast, squelch low, simplex offset and 5 W for a direct call. Use **Next Riverbend watch** to move to a later round. Reading or closing the browser costs no game time.
2. The landing crew has the first minute. **Yield one minute** before transmitting. **Identify Northlight and check in** requires a clear channel and a two-way path. You can also try Alder output 146.940 MHz, −600 kHz offset and 100 Hz access tone on a relay round. A simplex-only watch, a closed squelch and an unusable path have different remedies. Retune, change roles or wait for another watch.
3. **Listen to the handoff** needs both sides audible on Riverbend simplex. The landing crew carries a direct set. Listening never keys your transmitter.
4. Turn to Ev. Replies appear when she finishes speaking or you stop playback. Any reply closes the story. Talk to Ev again to read her response. The Logbook distinguishes your check-in from listening to the crew. **Back to Northlight** leaves your rig, signed watch, work orders, lab, radio, roads and practice available. Leaving before replying preserves your selected role and any actual exchange. Choose **Resume The Basin Is Listening** after returning.

### The workshop route

**Q1 · The Things Worth Keeping.** From **Basin map**, visit Quarry Exchange. Each Quarry road takes 45 simulated minutes. Night arrivals wait until opening. Talk to Tomas Reed and Ben Calderon. Compare B17 with B18. A dated resistance reading tells you more than “tested” but says little about operation under load. **Free lab** opens the existing adjustable practice bank.

![Tomas and Ben at the workbench, with labelled drawers and a repaired clock](alpha-4c/quarry.webp)

**Q2 · Fix Something That Matters.** Open **Work orders** and take Rowan’s order. Pencil in a suspect. Measure mA at the current link. Disconnect the simulated supply, switch to Ω and measure R1 and R2 separately. Fit the matching spare for the open part. Reconnect, return to mA at the link and measure again. Enter total mW and sign. Tomas will help on request.

**Q3 · A Method, Not a Miracle.** Stay for the next box or return after 30 game minutes and ask Ben. Compare the drawing with the first one. Test both branches even if the label looks familiar. Ben explains what still worked and records the procedure. You performed the measurements and replacement. The card records that division of work.

![Ben’s completed parallel case showing a surviving branch and a signed test card](alpha-4c/method.webp)

**Q4 · Return Something Useful.** Check the return shelf after signing M1. Collect the box, go to Millcross, speak to Rowan and introduce yourself if needed. Hand over the box and card. The box now sits beside the ledger. The earlier seed agreement and its separate transport records stay intact.

Alternatively, **Isolate and leave unfinished** puts the job on the red tray. Traveling away by any route also disconnects the supply and defers unfinished work. Tell Rowan about the delay if you like. Reopen the box from **Work orders** and resume from the recorded measurements. Wait for **Saved locally** before closing. The player can deliver M1 before helping Ben or finish either order after the epilogue.

![The tagged box on Rowan’s counter after the handoff](alpha-4c/millcross.webp)

**Q5 · A Spare Worth Carrying** remains deferred. The shop has no inventory allocation model or competing demand for a scarce part.

**Q6 · The Basin Is Listening.** Return to Northlight for the short route above. The keepsakes reflect the player’s records. A landing receipt, showing that receipt to Rowan, filing a fallback with Nia, bringing home Imani’s public card and returning the test box are distinct events. An old route entry cannot establish a current link. Only Nia and, when listening, the landing crew take the round.

![Ev at Northlight with the caption for the cup and three possible replies](alpha-4c/tea.webp)

## How the work orders work

The [Quarry scene](../src/QuarryScene.vue) uses the shared painting, hotspots, replies and [settlement travel](../src/neighbors.ts). The station rig stays at Northlight. No new RF coordinates were assigned. [Service actions](../src/service.ts) handle measurements and filing. [Quarry](../src/quarry.ts) tracks the visit, report, pickup and receipt. The shelf, Millcross desk and log read those same events.

Rowan needs a small test load to check a supply before carrying it to the scales. The draft’s lamp would need behavior the [existing DC model](../src/toolkit/instruments.ts) cannot describe. Both fixtures use its 6 V source, ideal 100 Ω and 200 Ω resistors rated for 1 W each, one open and isolated resistance sockets. The workbench and practice use the same drawing and probes. The fixture checks neither supply endurance nor battery capacity.

| Card | Layout | Before | Isolated R1 / R2 | Replace | Powered retest | Total power |
| --- | --- | --- | --- | --- | --- | --- |
| M1 | Series | 0 mA | 100 Ω / OL | R2 | 20 mA | 120 mW |
| B2 | Parallel | 30 mA | OL / 200 Ω | R1 | 90 mA | 540 mW |

The interlock blocks a live resistance check across a part or an ammeter across the load. Either mistake counts as feedback and rules out independent transfer for that order. Choosing the wrong initial suspect carries no penalty. Premature fitting, an incorrect replacement or failed sign-off gives feedback. A hint or relevant reference marks an open job guided. A signed result requires the original draw, both isolated readings, the correct replacement, a powered retest and matching power. The [readiness view](../src/technician/readiness.ts) records unfinished work as exposure. Only an unassisted first completion of the parallel case can show transfer. The workshop and Toolkit share this limit. Neither card supplies elapsed-time retention. The [92-clause matrix](technician-2026-2030.md#t7d--t7d01-to-t7d11) keeps its existing pathways. Specialist review of regulatory and safety material remains open.

The [closing round](../src/closing.ts) uses the existing Riverbend schedule, receiver assessment and call action. It stores the actual setup and signal level for the exchange. A resume uses the saved recording. Listening and Ev’s scene grant no operating proficiency. The first signed watch, E06–E09 and archive relationships retain their original acquisition rules. No new historical evidence or General contact is introduced.

## Saves

[Format 6](../src/save.ts) is the only accepted format. Two optional regional records hold the Quarry orders and the closing round. Import checks order readings, sequence, custody, contact conditions and timing. A first visit must allow for the trip and opening time. The reader rejects a second claim of transfer and an operating check-in during the landing report. It checks recorded relay power against the current controller until there has been enough time to visit Alder and change it. The game keeps no complete history of switch positions. Panel focus and playback position are transient. Reopen **Work orders** or resume the round after loading.

Autosave pauses when an incompatible checkpoint is present. **Export save** exports the temporary session only. Keep older files for their matching build. To replace stored progress, explicitly confirm **Settings → Restart mission** or import a valid format 6 file and confirm replacement. The [browser checks](../tests/contact.spec.ts) use real format 4 and [format 5](../tests/fixtures/first-contact-format-5.json) exports. The older data survives play and reload. Newer formats also remain protected. No internal-build migrations run.

## Asset manifest

- OpenAI image generation produced the [Quarry painting](../src/art/quarry.webp) for this game, 624,766 bytes. The tagged [test box](../src/TestBox.vue) is an original SVG. The method slip is a scene layer. The existing local mixer supplies workshop ambience.
- OpenAI Sound generated the [six local MP3s](../src/scene/voice/) for the close, 224,904 bytes altogether. Ev’s `close-first-night`, `close-got-it` and `close-tea` and Nia’s `close-next-round` and `close-thanks` continue the game’s character voices. `close-cup` is the ceramic sound effect. The trimmed mono files have short edge fades. [SignalStrip](../src/scene/SignalStrip.vue) applies the radio treatment only to the call. See the [project asset terms](alpha-1.md#asset-manifest). Tomas, Ben, Rowan’s new handoff and the landing reply use text. No generation service runs in the game.
- The four screenshots are captures from the offline Chromium run, converted to WebP. Set `QUARRY_SHOTS` to an output directory when running [the workshop scenarios](../tests/quarry.spec.ts) to capture new PNGs.

## Verification and limits

Local checks against the production preview at `/break-squelch/` used the [project scripts](../package.json) and [workflow](../.github/workflows/test.yaml). Hosted checks appear separately on the PR.

| Check | Alpha 4B baseline | Alpha 4C |
| --- | --- | --- |
| `npm test` | 119 passed | 135 passed, including 193 distinct checkpoints per order |
| `npm run build` including Vue type checking | Passed | Passed, main JS 712.90 kB or 236.22 kB gzip |
| `npm run test:browser -- --workers=4` | 74 passed | 80 passed |
| Workflow lint, design document link and built index | — | Passed |

The [new campaign run](../tests/home.spec.ts) continued through the listen ending, practice and an offline reopen. The 1320 px sound-on run interrupted diagnosis, exported and imported a collected item, checked delivery and resumed Nia’s recording. The 375 px muted run used touch and reduced motion, heard the handoff through captions, reported a delay, resumed the guided repair and opened the practice lab. A 320 px test checks for horizontal overflow with the meter open. Keyboard checks include Enter and focus on the signed card. The checkpoint tests open supply, radio and archive practice from a pending round and then resume it. Reviewing the screens exposed a tiny SVG and a narrow ending scene. Both have size assertions now.

These were scripted playthroughs with screenshot inspection and a separate listen to the final clips. Physical phones, other browser engines, screen readers and independent playtesters remain untested. Vite still warns about the main chunk size. No application formatter, lint or complexity limit is configured. The service validator and transitions have the most branches in the new code because they check the physical sequence and reject contradictory imports. Keep those checks together when extending the bench.

Before release, test touch targets and spoken focus on devices and check whether players can distinguish a measured repair from a delivered one without the walkthrough. Decide which public save becomes the first supported baseline. Defer spare allocation, further voice coverage and any General campaign work to separate decisions. Story completion grants no license and says nothing about exam readiness.
