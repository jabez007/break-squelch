# Alpha 3 · A Place to Come Home To

## Playing the three encounters

**The First Morning.** After First Contact, rest at Northlight or go straight to the regional mission. The work board beside the radio holds Rowan's slip, pending traffic and a page for an optional nickname, motivation and experience. All three can be edited or cleared. Experience changes the wording of a tip. Motivation suggests work after the watch. Neither changes the rig or grants credit.

The morning round starts at 07:20. Rowan listens on the usual Millcross windows through the end of the morning. **Wait for check-in** moves to a window. **Take the mic** opens the rig without tuning it. Choose Millcross and make a call. A bad offset, mode or path still matters. If you miss a window, the board offers the next one. You can defer one morning and undo it on the board. Rowan still answers early calls when the path works. They leave the appointment open. Ev explains why US operators move routine traffic off the [national simplex calling frequency](https://www.arrl.org/band-plan). The fictional round stays on 146.520 MHz. The log retains the latest morning call. Asking for Rowan's historical account remains a separate choice.

Inspect the basin map before departure. Its lines record past routes and leads. Expand a channel under **Radio paths** for a current estimate with the same antenna, mode, power, squelch, offset and tone. An estimate records no call or reply. The portable goes with you. Pack your meter or use Alder's loan meter. Both use the same controller measurements. Larch is a 25-minute ride each way. Its repaired tester remains there and the spare microphone cannot be collected twice.

**The Chair Beside the Bench.** File the Bellweather chronology and return home. Speak to Ev to review Nia's next window and the fallback. Start Standing Watch independently or ask Ev to guide the safety check. The latter calls the existing hint action for the current duty. Later duties still start without assistance. Leave and reopen the shift if you need more time.

**The Morning After.** Return to the station after signing. Rest until the morning round. Ev reads the time of Millcross's priority receipt in the first watch log. A practice drill cannot change that entry. Ev keeps the review open until you read the signed log through the green notebook, the header Logbook or the radio. Later [morning conversations](../src/mornings.ts) can refer to yesterday's work. Every third day, Rowan can ask for a signal check from the mill floor during the regular round. Tomas's loan equipment is available through Ev at the Northlight bench. Take the load bank job, call Rowan again or return to the air without a work order.

## Implementation choices

- [Home activities](../src/home.ts) use the [station clock](../src/schedule.ts). Morning starts at 06:00, afternoon at noon, evening at 18:00 and night at 21:00. Travel, operating actions, waiting and rest cost fictional minutes. Reading, closing a tab and returning cost none. Real timestamps still govern [watch retrieval](../src/watchRecord.ts) and [workshop practice](../src/toolkit/book.ts).
- The [regional dispatcher](../src/traffic.ts) records a check-in only after an explicit successful Millcross call from Northlight during the round. A traffic readback can also prove a two-way path but leaves the appointment open. The [traffic desk](../src/TrafficPanel.vue) sends the same tuning and wait actions as the main rig. [Captions](../src/scene/SignalStrip.vue) announce the speaker, playback type and received words together. The [T2C03 mapping](technician-2026-2030.md#alpha-2-operating-evidence) was already correct on development. A [regression check](../tests/reception.test.ts) covers it.
- The [scene](../src/scene/WorldScene.vue) keeps the original painting. Lighting and the existing ambience filter follow local time. [Desk overlays](../src/scene/DeskMarks.vue) draw the route, receiver case and first signed notebook from saved facts. New dialogue uses text. No new voice tracks, renderer, dependencies or remote assets are required.
- The [map](../src/BasinMap.vue) reuses the existing terrain coordinates and path assessment. Millcross and Riverbend are radio destinations. Bellweather and Quarry have no invented coordinates. Larch is an excursion view, outside the modeled radio sites. The station remains at Northlight. A return visit gives no new salvage. Opening repeater help at Larch records guidance. Return to Northlight to start checkpoint practice.

## Save compatibility

[The codec](../src/save.ts) accepts versions 1 through 3. It validates each saved state and checksum. Missing home fields mean no identity, no postponement and no recorded morning call. Existing timestamps, measurements, first agreements, historical entries and signed logs stay intact. An old visit with no surviving record cannot always be inferred. The map leaves that trail open without claiming a visit.

The next save or export writes version 3, including the optional identity. The optional `home.reviewed` flag records opening the signed log once Ev's review is due. If absent, even a late return after several days can trigger the review. Newer numbered saves trigger an update message. Early Alpha 3 builds wrote version 2. Some wrote the review flag and some rejected it. The same reader accepts both variants. Version 3 makes older builds display their update message before checking individual fields. Keep the original export to return to an older build. This policy covers the integrated Technician saves, excluding discarded development formats.

## Playthrough and observations

The [browser route](../tests/home.spec.ts) starts a new game with sound at 1440 × 960, then plays offline. It repairs the receiver, recovers the microphone, calls Millcross, rests and takes the morning round. It continues through Alder, the seed agreement and Bellweather. During the first watch the operator joins Nia's net, takes net control and files the log with the 11:23 receipt on day two. The operator rests, reads the notebook, files the load bank repair and closes the tab. [Separate watch tests](../tests/watch.spec.ts) cover repeat drills. A new offline tab in the same browser context finds the operator and filed work.

The route uses Playwright input. I reviewed the rendered scenes and ran separate keyboard and touch checks in Chromium. These observations do not include human playtesting.

- The pencil marks and green watch book distinguish the two mornings. In offline Chromium, the shack window at 14:00 and 23:00 and the depot at 00:15 and 14:00 showed distinct skies with the lamps still lit. CSS layers reuse the original paintings. Ev's pose stays fixed.
- Rowan's question gives the direct test a purpose. Rest is optional. The longest interruption on a phone was returning to the dial while relaying traffic. At 390 × 844, with the checked Riverbend reply, the desk channel selector was 506 CSS pixels above the relay button. The main dial was 1,608 pixels away. Full antenna controls still require a trip to the main instrument.
- On the same narrow layout, Escape returned focus to the work board. The map fit its dialog without horizontal scrolling. Review caught dark text on the board buttons and a focus change after First Contact. Both have regression coverage. Muted play, touch, reduced motion, a guided handover and a return to Larch were exercised separately.
- The work board gives a reason to return without putting an exam score in the scene. Rowan has a short recurring check-in. The landing request, traffic practice, investigation and Quarry work remain voluntary.

## Verification

The [unit tests](../tests/home.test.ts) cover missed and deferred calls, radio failures, duplicate calls, travel and save round trips. The suite loads [two original Alpha 2 exports](../tests/fixtures/alpha-2) with a pending receipt and a signed watch. The full check used five exports made with the actual [Alpha 2 merge](https://github.com/jabez007/break-squelch/commit/0b2a2792cd3fdfdbb95a95f668180fa0cbbf73b9) covering First Contact, the regional link, a pending receipt, Bellweather and the signed watch. Each decoded unchanged and survived a version 2 export and reload in the initial playthrough. Both Alpha 2 fixtures and two exports from `dad8be4`, before and [after the review](../tests/fixtures/alpha-3/reviewed.json), survived a version 3 round trip unchanged. The reader at `4224397` gave the update message for all four new exports.

The [project scripts](../package.json) passed 97 unit tests and 58 Chromium scenarios. Type checking, the production build, [workflow](../.github/workflows/test.yaml) lint and whitespace checks passed. There is no configured application linter, formatter or complexity threshold. Vite reported 618.55 kB for the main script, 204.32 kB compressed, with the existing large chunk and Zod annotation warnings.

## Alpha 4

Try the board with a screen reader user and on physical phones. Watch how people find the identity form below the traffic slips, and whether they notice the notebook without a prompt. Test more varied returns with the same operators before adding more scheduled work. Keep permanent decisions apart from practice. Specialist curriculum review and the General campaign remain outside this change.
